import { Router } from 'express';
import { supabase } from '../lib/supabase.js';

const safeLimit = (value, fallback = 50) => {
  const parsed = Number(value || fallback);
  return Number.isFinite(parsed) ? Math.min(Math.max(parsed, 1), 500) : fallback;
};

export const createCrudRouter = ({ table, defaultOrder = 'id' }) => {
  const router = Router();

  router.get('/', async (req, res) => {
    const limit = safeLimit(req.query.limit, 50);
    const offset = Math.max(Number(req.query.offset || 0), 0);

    const { data, error, count } = await supabase
      .from(table)
      .select('*', { count: 'exact' })
      .order(defaultOrder, { ascending: true })
      .range(offset, offset + limit - 1);

    if (error) {
      return res.status(400).json({ error: error.message, table });
    }

    return res.json({ table, count, data, limit, offset });
  });

  router.get('/:id', async (req, res) => {
    const { data, error } = await supabase
      .from(table)
      .select('*')
      .eq('id', req.params.id)
      .maybeSingle();

    if (error) {
      return res.status(400).json({ error: error.message, table });
    }

    if (!data) {
      return res.status(404).json({ error: `Registro não encontrado em ${table}.` });
    }

    return res.json(data);
  });

  router.post('/', async (req, res) => {
    const { data, error } = await supabase.from(table).insert(req.body).select().single();

    if (error) {
      return res.status(400).json({ error: error.message, table });
    }

    return res.status(201).json(data);
  });

  router.patch('/:id', async (req, res) => {
    const { data, error } = await supabase
      .from(table)
      .update(req.body)
      .eq('id', req.params.id)
      .select()
      .maybeSingle();

    if (error) {
      return res.status(400).json({ error: error.message, table });
    }

    if (!data) {
      return res.status(404).json({ error: `Registro não encontrado em ${table}.` });
    }

    return res.json(data);
  });

  router.delete('/:id', async (req, res) => {
    const { data, error } = await supabase
      .from(table)
      .delete()
      .eq('id', req.params.id)
      .select('id')
      .maybeSingle();

    if (error) {
      return res.status(400).json({ error: error.message, table });
    }

    if (!data) {
      return res.status(404).json({ error: `Registro não encontrado em ${table}.` });
    }

    return res.json({ message: `Registro ${req.params.id} removido de ${table}.` });
  });

  return router;
};
