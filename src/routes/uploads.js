import fs from 'fs';
import path from 'path';
import { Router } from 'express';
import multer from 'multer';
import { supabase } from '../lib/supabase.js';

const router = Router();

const uploadsRoot = path.resolve('uploads');
const patientsDir = path.join(uploadsRoot, 'patients');
const doctorsDir = path.join(uploadsRoot, 'doctors');

[uploadsRoot, patientsDir, doctorsDir].forEach((dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    if (req.params.entity === 'patients') {
      return cb(null, patientsDir);
    }

    return cb(null, doctorsDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase() || '.jpg';
    const safeExt = ['.jpg', '.jpeg', '.png', '.webp'].includes(ext) ? ext : '.jpg';
    cb(null, `${req.params.id}-${Date.now()}${safeExt}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      return cb(null, true);
    }

    return cb(new Error('Apenas imagens são permitidas.'));
  },
});

const buildFileUrl = (entity, filename) => `/uploads/${entity}/${filename}`;

router.post('/:entity/:id/photo', upload.single('photo'), async (req, res) => {
  const { entity, id } = req.params;

  if (!['patients', 'doctors'].includes(entity)) {
    return res.status(400).json({ error: 'Entidade inválida. Use patients ou doctors.' });
  }

  if (!req.file) {
    return res.status(400).json({ error: 'Arquivo não enviado. Use campo form-data "photo".' });
  }

  const fileUrl = buildFileUrl(entity, req.file.filename);

  if (entity === 'patients') {
    const { data, error } = await supabase
      .from('users')
      .update({ foto: fileUrl })
      .eq('id', id)
      .select('id, nome, telefone, email, foto')
      .maybeSingle();

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    if (!data) {
      return res.status(404).json({ error: 'Paciente não encontrado.' });
    }

    return res.status(201).json({
      message: 'Foto do paciente atualizada com sucesso.',
      file_url: fileUrl,
      patient: data,
    });
  }

  const { data, error } = await supabase
    .from('doctors')
    .update({ foto: fileUrl })
    .eq('id', id)
    .select('*')
    .maybeSingle();

  if (error) {
    return res.status(400).json({ error: error.message });
  }

  if (!data) {
    return res.status(404).json({ error: 'Médico não encontrado.' });
  }

  return res.status(201).json({
    message: 'Foto do médico atualizada com sucesso.',
    file_url: fileUrl,
    doctor: data,
  });
});

router.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ error: 'Imagem excede 5MB.' });
    }

    return res.status(400).json({ error: error.message });
  }

  if (error) {
    return res.status(400).json({ error: error.message });
  }

  return next();
});

export default router;
