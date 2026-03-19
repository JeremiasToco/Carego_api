import { Router } from 'express';
import authRouter from './auth.js';
import { createCrudRouter } from './crudFactory.js';
import uploadsRouter from './uploads.js';

const router = Router();

const resources = [
  { path: 'users', table: 'users' },
  { path: 'doctors', table: 'doctors' },
  { path: 'specialties', table: 'specialties' },
  { path: 'provinces', table: 'provinces' },
  { path: 'municipalities', table: 'municipalities' },
  { path: 'communes', table: 'communes' },
  { path: 'addresses', table: 'addresses' },
  { path: 'consultations', table: 'consultations' },
  { path: 'payments', table: 'payments' },
  { path: 'wallets', table: 'wallets' },
  { path: 'transactions', table: 'transactions' },
  { path: 'doctor-locations', table: 'doctor_locations' },
  { path: 'ratings', table: 'ratings' },
  { path: 'consultation-notes', table: 'consultation_notes' },
];

router.get('/', (_, res) => {
  res.json({
    name: 'CAREGO API',
    version: '1.3.0',
    auth: {
      patient_register: '/api/auth/patients/register',
      patient_login: '/api/auth/patients/login',
      doctor_register: '/api/auth/doctors/register',
      doctor_login: '/api/auth/doctors/login',
    },
    uploads: {
      patient_photo: '/api/uploads/patients/:id/photo',
      doctor_photo: '/api/uploads/doctors/:id/photo',
    },
    resources: resources.map((resource) => `/api/${resource.path}`),
  });
});

router.use('/auth', authRouter);
router.use('/uploads', uploadsRouter);

resources.forEach(({ path, table }) => {
  router.use(`/${path}`, createCrudRouter({ table }));
});

export default router;
