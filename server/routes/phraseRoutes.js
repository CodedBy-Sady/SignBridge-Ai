import express from 'express';
import {
  getPhrases,
  createPhrase,
  markPhraseUsed,
  deletePhrase
} from '../controllers/phraseController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.use(authMiddleware);

router.get('/', getPhrases);
router.post('/', createPhrase);
router.patch('/:id/use', markPhraseUsed);
router.delete('/:id', deletePhrase);

export default router;
