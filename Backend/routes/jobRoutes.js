import express from 'express';
import {
    createJob,
    getJobs,
    updateJob,
    deleteJob,
    getStats
} from '../controllers/jobController.js'
const router = express.Router();

router.post('/', createJob)
router.get('/', getJobs)
router.get('/stats', getStats)
router.put('/:id', updateJob)
router.delete('/:id', deleteJob)

export default router;