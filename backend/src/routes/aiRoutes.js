const express = require('express');
const multer = require('multer');
const os = require('os');
const path = require('path');
const fs = require('fs');
const { z } = require('zod');
const { validate } = require('../middlewares/validateMiddleware');
const { authenticateToken } = require('../middlewares/authMiddleware');
const aiController = require('../controllers/aiController');

const router = express.Router();

// Configuración de Multer para upload de fotos de cartillas (compatible con Cloud Run /tmp)
let uploadDir = path.join(__dirname, '../../uploads');
try {
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }
} catch {
  uploadDir = path.join(os.tmpdir(), 'panas-uploads');
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'carnet-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 } // 10 MB
});

const healthConsultSchema = z.object({
  body: z.object({
    pet_id: z.string().optional(),
    current_symptoms: z.string().min(3, 'Describa los síntomas observados en al menos 3 caracteres'),
    food_brand: z.string().optional(),
    age: z.string().optional(),
    species: z.string().optional(),
    breed: z.string().optional()
  })
});

router.use(authenticateToken);

// OCR de carnet con imagen (vía file o multipart)
router.post('/ocr/vaccine-card', upload.single('image'), aiController.ocrVaccineCard);

// Consulta y triaje veterinario asistido por IA
router.post('/health/consult', validate(healthConsultSchema), aiController.consultHealthTriage);

module.exports = router;
