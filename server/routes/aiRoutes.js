import express from 'express';
import { reconstructSignSentence, classifyLandmarksStub, synthesizeSpeech } from '../controllers/aiController.js';

const router = express.Router();

router.post('/reconstruct', reconstructSignSentence);
router.post('/classify-landmarks', classifyLandmarksStub);
router.post('/tts', synthesizeSpeech);

export default router;

