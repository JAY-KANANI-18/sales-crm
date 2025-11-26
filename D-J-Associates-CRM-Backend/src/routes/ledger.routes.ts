import { Router } from 'express';
import { ledgerController } from '../controllers/ledger.controller';
import { authenticate, authorize } from '../middleware/auth';
import { errorHandler } from '../middleware/errorHandler';

const router = Router();

router.use(authenticate);

router.post('/', authorize('ledger', 'create'), errorHandler(ledgerController.createLedger));
router.get('/', authorize('ledger', 'read'), errorHandler(ledgerController.getLedgers));
router.get('/:id', authorize('ledger', 'read'), errorHandler(ledgerController.getLedger));
router.put('/:id', authorize('ledger', 'update'), errorHandler(ledgerController.updateLedger));
router.delete('/:id', authorize('ledger', 'delete'), errorHandler(ledgerController.deleteLedger));

export default router;
