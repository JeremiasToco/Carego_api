# CAREGO API

API REST da palataforma carego.

## Requisitos

- Node.js 20+
- Projeto Supabase criado
- Service Role Key do Supabase

## Configuração

```bash
cp .env.example .env
```

Preencha `.env`:

```env
PORT=3000
SUPABASE_URL=https://SEU-PROJETO.supabase.co
SUPABASE_SERVICE_ROLE_KEY=SUA_SERVICE_ROLE_KEY
```

Execute o schema SQL no Supabase com o arquivo `db/schema.sql`.

## Instalação e execução

```bash
npm install
npm run dev
```

Base URL local: `http://localhost:3000`

---

## Padrão de resposta e paginação

### Paginação (listas)

Todos os endpoints de lista aceitam:

- `limit` (1 a 500)
- `offset` (>= 0)

Exemplo:

```http
GET /api/users?limit=20&offset=0
```

### Códigos de status comuns

- `200` sucesso
- `201` criado
- `400` erro de validação/query
- `401` credenciais inválidas
- `403` login válido sem perfil médico
- `404` recurso não encontrado
- `409` conflito (ex.: telefone/email já existente)
- `500` erro interno do servidor

---

## Endpoints globais

### Health

- `GET /health`

**Resposta exemplo**

```json
{
  "status": "ok",
  "service": "carego-api",
  "timestamp": "2026-03-19T12:00:00.000Z"
}
```

### Índice

- `GET /api`

Retorna versão e lista de recursos disponíveis.

---

## Autenticação

## Pacientes

### Registrar paciente

- `POST /api/auth/patients/register`

**Body**

```json
{
  "nome": "Ana João",
  "telefone": "+244923000111",
  "email": "ana@example.com",
  "senha": "123456",
  "data_nascimento": "1995-08-10",
  "genero": "F"
}
```

### Login paciente

- `POST /api/auth/patients/login`

**Body**

```json
{
  "login": "+244923000111",
  "senha": "123456"
}
```

## Médicos

### Registrar médico

- `POST /api/auth/doctors/register`

**Body**

```json
{
  "nome": "Dr. Paulo",
  "telefone": "+244923000222",
  "email": "paulo@example.com",
  "senha": "123456",
  "data_nascimento": "1988-03-12",
  "genero": "M",
  "numero_ordem": "ORD-2026-001",
  "especialidade_id": 1,
  "anos_experiencia": 5,
  "foto": "https://...",
  "documento_bi": "BI123"
}
```

### Login médico

- `POST /api/auth/doctors/login`

**Body**

```json
{
  "login": "+244923000222",
  "senha": "123456"
}
```

---

## Upload de imagens

### Upload foto de paciente

- `POST /api/uploads/patients/:id/photo`
- Content-Type: `multipart/form-data`
- Campo do arquivo: `photo`

**Exemplo cURL**

```bash
curl -X POST http://localhost:3000/api/uploads/patients/1/photo \
  -F "photo=@/caminho/foto-paciente.jpg"
```

### Upload foto de médico

- `POST /api/uploads/doctors/:id/photo`
- Content-Type: `multipart/form-data`
- Campo do arquivo: `photo`

**Exemplo cURL**

```bash
curl -X POST http://localhost:3000/api/uploads/doctors/2/photo \
  -F "photo=@/caminho/foto-medico.jpg"
```

As imagens ficam disponíveis via rota estática `/uploads/...`.

---

## Documentação completa por recurso

> Para **todos** os recursos abaixo, os endpoints padrão são:
>
> - `GET /api/<resource>?limit=&offset=`
> - `GET /api/<resource>/:id`
> - `POST /api/<resource>`
> - `PATCH /api/<resource>/:id`
> - `DELETE /api/<resource>/:id`

### 1) Users (`/api/users`)

**Campos principais**

- `id`, `nome`, `telefone`, `email`, `password`, `foto`, `data_nascimento`, `genero`, `created_at`, `updated_at`

**Exemplo de criação**

```json
{
  "nome": "Maria Silva",
  "telefone": "+244923000333",
  "email": "maria@example.com",
  "password": "hash-ou-senha",
  "data_nascimento": "1992-07-18",
  "genero": "F"
}
```

### 2) Doctors (`/api/doctors`)

**Campos principais**

- `id`, `user_id`, `numero_ordem`, `especialidade_id`, `anos_experiencia`, `foto`, `documento_bi`, `estado_verificacao`, `avaliacao_media`, `disponivel`, `created_at`

**Exemplo de criação**

```json
{
  "user_id": 10,
  "numero_ordem": "ORD-2026-002",
  "especialidade_id": 1,
  "anos_experiencia": 8,
  "foto": "https://...",
  "documento_bi": "BI456",
  "estado_verificacao": "pending",
  "disponivel": true
}
```

### 3) Specialties (`/api/specialties`)

**Campos principais**

- `id`, `nome`, `descricao`

**Exemplo de criação**

```json
{
  "nome": "Cardiologia",
  "descricao": "Especialidade do coração"
}
```

### 4) Provinces (`/api/provinces`)

**Campos principais**

- `id`, `nome`

**Exemplo de criação**

```json
{
  "nome": "Luanda"
}
```

### 5) Municipalities (`/api/municipalities`)

**Campos principais**

- `id`, `province_id`, `nome`

**Exemplo de criação**

```json
{
  "province_id": 1,
  "nome": "Belas"
}
```

### 6) Communes (`/api/communes`)

**Campos principais**

- `id`, `municipality_id`, `nome`

**Exemplo de criação**

```json
{
  "municipality_id": 1,
  "nome": "Benfica"
}
```

### 7) Addresses (`/api/addresses`)

**Campos principais**

- `id`, `user_id`, `province_id`, `municipality_id`, `commune_id`, `bairro`, `rua`, `numero_casa`, `referencia`, `latitude`, `longitude`, `created_at`

**Exemplo de criação**

```json
{
  "user_id": 1,
  "province_id": 1,
  "municipality_id": 1,
  "commune_id": 1,
  "bairro": "Talatona",
  "rua": "Rua 10",
  "numero_casa": "45",
  "referencia": "Perto do mercado",
  "latitude": -8.90123,
  "longitude": 13.20123
}
```

### 8) Consultations (`/api/consultations`)

**Campos principais**

- `id`, `paciente_id`, `doctor_id`, `especialidade_id`, `endereco_id`, `tipo_consulta`, `descricao_sintomas`, `preco`, `estado`, `data_agendada`, `urgente`, `created_at`

**Observação**

- `paciente_id` referencia `users.id`
- `doctor_id` referencia `doctors.id`

**Exemplo de criação**

```json
{
  "paciente_id": 1,
  "doctor_id": 2,
  "especialidade_id": 1,
  "endereco_id": 10,
  "tipo_consulta": "presencial",
  "descricao_sintomas": "dor de cabeça",
  "preco": 15000,
  "estado": "pendente",
  "data_agendada": "2026-03-25T10:00:00",
  "urgente": false
}
```

### 9) Payments (`/api/payments`)

**Campos principais**

- `id`, `consultation_id`, `metodo`, `referencia_pagamento`, `valor_total`, `estado`, `data_pagamento`

**Exemplo de criação**

```json
{
  "consultation_id": 15,
  "metodo": "multicaixa",
  "referencia_pagamento": "REF-123",
  "valor_total": 15000,
  "estado": "pago",
  "data_pagamento": "2026-03-20T12:30:00"
}
```

### 10) Wallets (`/api/wallets`)

**Campos principais**

- `id`, `doctor_id`, `saldo`

**Exemplo de criação**

```json
{
  "doctor_id": 2,
  "saldo": 250000
}
```

### 11) Transactions (`/api/transactions`)

**Campos principais**

- `id`, `consultation_id`, `doctor_id`, `valor_medico`, `valor_plataforma`, `percentagem_medico`, `percentagem_plataforma`, `data_transacao`

**Exemplo de criação**

```json
{
  "consultation_id": 15,
  "doctor_id": 2,
  "valor_medico": 12000,
  "valor_plataforma": 3000,
  "percentagem_medico": 80,
  "percentagem_plataforma": 20,
  "data_transacao": "2026-03-20T12:40:00"
}
```

### 12) Doctor Locations (`/api/doctor-locations`)

**Campos principais**

- `id`, `doctor_id`, `latitude`, `longitude`, `updated_at`

**Exemplo de criação**

```json
{
  "doctor_id": 2,
  "latitude": -8.81234,
  "longitude": 13.24567
}
```

### 13) Ratings (`/api/ratings`)

**Campos principais**

- `id`, `consultation_id`, `paciente_id`, `doctor_id`, `pontualidade`, `profissionalismo`, `atendimento`, `comentario`, `created_at`

**Exemplo de criação**

```json
{
  "consultation_id": 15,
  "paciente_id": 1,
  "doctor_id": 2,
  "pontualidade": 5,
  "profissionalismo": 5,
  "atendimento": 4,
  "comentario": "Muito bom atendimento"
}
```

### 14) Consultation Notes (`/api/consultation-notes`)

**Campos principais**

- `id`, `consultation_id`, `observacoes`, `recomendacoes`, `created_at`

**Exemplo de criação**

```json
{
  "consultation_id": 15,
  "observacoes": "Paciente com sinais de melhoria",
  "recomendacoes": "Retorno em 15 dias"
}
```
