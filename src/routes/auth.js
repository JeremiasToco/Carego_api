import bcrypt from 'bcryptjs';
import { Router } from 'express';
import { supabase } from '../lib/supabase.js';

const authRouter = Router();

const sanitizeUser = (user) => {
  if (!user) return null;

  const { password, ...safeUser } = user;
  return safeUser;
};

const findUserByLogin = async (login) =>
  supabase
    .from('users')
    .select('*')
    .or(`telefone.eq.${login},email.eq.${login}`)
    .limit(1)
    .maybeSingle();

const createPatientUser = async ({ nome, telefone, email, senha, data_nascimento, genero }) => {
  const { data: existingUser, error: existingError } = await supabase
    .from('users')
    .select('id')
    .or(`telefone.eq.${telefone}${email ? `,email.eq.${email}` : ''}`)
    .limit(1)
    .maybeSingle();

  if (existingError) {
    return { error: existingError.message, status: 400 };
  }

  if (existingUser) {
    return { error: 'Já existe um usuário com este telefone ou email.', status: 409 };
  }

  const passwordHash = await bcrypt.hash(senha, 10);

  const { data: newUser, error: insertError } = await supabase
    .from('users')
    .insert({
      nome,
      telefone,
      email,
      password: passwordHash,
      data_nascimento,
      genero,
    })
    .select('*')
    .single();

  if (insertError) {
    return { error: insertError.message, status: 400 };
  }

  return { data: newUser, status: 201 };
};

authRouter.post('/patients/register', async (req, res) => {
  const { nome, telefone, senha } = req.body;

  if (!nome || !telefone || !senha) {
    return res.status(400).json({ error: 'Campos obrigatórios: nome, telefone, senha.' });
  }

  const result = await createPatientUser(req.body);

  if (result.error) {
    return res.status(result.status).json({ error: result.error });
  }

  return res.status(201).json({
    message: 'Paciente criado com sucesso.',
    user: sanitizeUser(result.data),
  });
});

authRouter.post('/patients/login', async (req, res) => {
  const { login, senha } = req.body;

  if (!login || !senha) {
    return res.status(400).json({ error: 'Campos obrigatórios: login e senha.' });
  }

  const { data: user, error } = await findUserByLogin(login);

  if (error) {
    return res.status(400).json({ error: error.message });
  }

  if (!user) {
    return res.status(401).json({ error: 'Credenciais inválidas.' });
  }

  const isPasswordValid = await bcrypt.compare(senha, user.password);

  if (!isPasswordValid) {
    return res.status(401).json({ error: 'Credenciais inválidas.' });
  }

  return res.json({
    message: 'Login de paciente efetuado com sucesso.',
    patient: sanitizeUser(user),
  });
});

authRouter.post('/doctors/register', async (req, res) => {
  const {
    nome,
    telefone,
    email,
    senha,
    data_nascimento,
    genero,
    numero_ordem,
    especialidade_id,
    anos_experiencia,
    foto,
    documento_bi,
  } = req.body;

  if (!nome || !telefone || !senha || !numero_ordem || !especialidade_id) {
    return res.status(400).json({
      error: 'Campos obrigatórios: nome, telefone, senha, numero_ordem, especialidade_id.',
    });
  }

  const userResult = await createPatientUser({
    nome,
    telefone,
    email,
    senha,
    data_nascimento,
    genero,
  });

  if (userResult.error) {
    return res.status(userResult.status).json({ error: userResult.error });
  }

  const { data: doctor, error: doctorError } = await supabase
    .from('doctors')
    .insert({
      user_id: userResult.data.id,
      numero_ordem,
      especialidade_id,
      anos_experiencia,
      foto,
      documento_bi,
    })
    .select('*')
    .single();

  if (doctorError) {
    await supabase.from('users').delete().eq('id', userResult.data.id);
    return res.status(400).json({ error: doctorError.message });
  }

  return res.status(201).json({
    message: 'Médico criado com sucesso.',
    user: sanitizeUser(userResult.data),
    doctor,
  });
});

authRouter.post('/doctors/login', async (req, res) => {
  const { login, senha } = req.body;

  if (!login || !senha) {
    return res.status(400).json({ error: 'Campos obrigatórios: login e senha.' });
  }

  const { data: user, error } = await findUserByLogin(login);

  if (error) {
    return res.status(400).json({ error: error.message });
  }

  if (!user) {
    return res.status(401).json({ error: 'Credenciais inválidas.' });
  }

  const isPasswordValid = await bcrypt.compare(senha, user.password);

  if (!isPasswordValid) {
    return res.status(401).json({ error: 'Credenciais inválidas.' });
  }

  const { data: doctor, error: doctorError } = await supabase
    .from('doctors')
    .select('*')
    .eq('user_id', user.id)
    .maybeSingle();

  if (doctorError) {
    return res.status(400).json({ error: doctorError.message });
  }

  if (!doctor) {
    return res.status(403).json({ error: 'Usuário autenticado, mas sem perfil de médico.' });
  }

  return res.json({
    message: 'Login de médico efetuado com sucesso.',
    user: sanitizeUser(user),
    doctor,
  });
});

export default authRouter;
