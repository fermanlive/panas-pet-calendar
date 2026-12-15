const crypto = require('crypto');
const { pool, isDbConnected, memoryStore } = require('../config/db');
const { successResponse, errorResponse } = require('../utils/responseHelper');

// POST /api/ai/ocr/vaccine-card
async function ocrVaccineCard(req, res, next) {
  try {
    const userId = req.user.id;
    const { pet_id, image_url } = req.body;
    
    // Si viene archivo mediante multer multipart/form-data
    const fileUploaded = req.file ? `/uploads/${req.file.filename}` : null;
    const targetImage = image_url || fileUploaded || 'https://storage.panas.app/carnet-ejemplo.jpg';

    // Mock estructurado de OCR inteligente con Gemini Vision
    const parsedData = {
      detected_type: 'vaccine',
      pet_name_detected: 'Paris',
      vaccine_name: 'Séxtuple / Polivalente (DAPP)',
      dose_type: 'Refuerzo Anual',
      application_date: '2026-08-20',
      next_booster_date: '2027-08-20',
      lot_number: 'LOT-A192B88',
      laboratory: 'Zoetis Vanguard Plus',
      clinic_vet: 'Clínica Veterinaria San Francisco',
      vet_license: 'COL-VET-9821',
      confidence_score: 0.965
    };

    if (isDbConnected() && pool) {
      const query = `
        INSERT INTO ai_consultations (user_id, pet_id, type, input_prompt_or_image_url, structured_response, confidence_score)
        VALUES ($1, $2, 'ocr_vaccine_card', $3, $4, $5)
        RETURNING id, created_at
      `;
      const result = await pool.query(query, [userId, pet_id || null, targetImage, JSON.stringify(parsedData), parsedData.confidence_score]);
      parsedData.consultation_id = result.rows[0].id;
    } else {
      const consultation = {
        id: crypto.randomUUID(),
        user_id: userId,
        pet_id: pet_id || null,
        type: 'ocr_vaccine_card',
        input_prompt_or_image_url: targetImage,
        structured_response: parsedData,
        confidence_score: parsedData.confidence_score,
        created_at: new Date()
      };
      memoryStore.ai_consultations.push(consultation);
      parsedData.consultation_id = consultation.id;
    }

    return successResponse(res, parsedData, 'Carnet de vacunación procesado exitosamente por IA');
  } catch (err) {
    next(err);
  }
}

// POST /api/ai/health/consult
async function consultHealthTriage(req, res, next) {
  try {
    const userId = req.user.id;
    const { pet_id, current_symptoms, food_brand, age, species = 'dog', breed = 'Caniche' } = req.body;

    if (!current_symptoms) {
      return errorResponse(res, 'Debe describir los síntomas actuales observados', 400);
    }

    // Análisis del nivel de severidad basado en palabras clave clínicas
    const symptomsLower = current_symptoms.toLowerCase();
    let severity = 'leve';
    let urgencyLevel = 'baja';
    let emergencyAlert = false;

    if (symptomsLower.includes('convuls') || symptomsLower.includes('sangre') || symptomsLower.includes('dificultad para respirar') || symptomsLower.includes('inconsciente')) {
      severity = 'urgente';
      urgencyLevel = 'crítica';
      emergencyAlert = true;
    } else if (symptomsLower.includes('fiebre') || symptomsLower.includes('vómito continuo') || symptomsLower.includes('no come') || symptomsLower.includes('letargo')) {
      severity = 'moderada';
      urgencyLevel = 'media';
    }

    const aiResponse = {
      pet_profile: {
        species,
        breed,
        age: age || 'Adulto',
        diet: food_brand || 'No especificada'
      },
      severity_level: severity,
      urgency: urgencyLevel,
      emergency_alert: emergencyAlert,
      clinical_summary: `Se evaluó el cuadro de síntomas: "${current_symptoms}". Se clasifica como un caso de severidad ${severity.toUpperCase()}.`,
      immediate_recommendations: [
        'Mantener hidratación ofreciendo agua limpia y fresca en pequeñas cantidades.',
        'Evitar suministrar medicamentos humanos (como acetaminofén o ibuprofeno) bajo ninguna circunstancia.',
        'Monitorear temperatura corporal, encías y frecuencia de deposiciones en las próximas 4 a 6 horas.'
      ],
      suggested_questions_for_vet: [
        '¿Es necesario realizar un cuadro hemático o coprológico?',
        '¿Se debe suspender la dieta habitual e iniciar dieta blanda (arroz con pechuga sin condimentos)?',
        '¿Requiere protector gástrico o suero oral especializado?'
      ],
      warning_signs_to_rush_emergency: [
        'Vómitos repetidos más de 3 veces en un lapso de 2 horas',
        'Presencia de sangre en heces o vómito',
        'Decaimiento extremo o encías pálidas/azuladas'
      ]
    };

    if (isDbConnected() && pool) {
      const query = `
        INSERT INTO ai_consultations (user_id, pet_id, type, input_prompt_or_image_url, structured_response, severity_level)
        VALUES ($1, $2, 'health_triage', $3, $4, $5)
        RETURNING id, created_at
      `;
      const result = await pool.query(query, [userId, pet_id || null, current_symptoms, JSON.stringify(aiResponse), severity]);
      aiResponse.consultation_id = result.rows[0].id;
    } else {
      const consultation = {
        id: crypto.randomUUID(),
        user_id: userId,
        pet_id: pet_id || null,
        type: 'health_triage',
        input_prompt_or_image_url: current_symptoms,
        structured_response: aiResponse,
        severity_level: severity,
        created_at: new Date()
      };
      memoryStore.ai_consultations.push(consultation);
      aiResponse.consultation_id = consultation.id;
    }

    return successResponse(res, aiResponse, 'Evaluación y triaje de salud generado exitosamente');
  } catch (err) {
    next(err);
  }
}

module.exports = {
  ocrVaccineCard,
  consultHealthTriage
};
