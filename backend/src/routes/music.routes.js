import express from 'express';
import musicController from '../controllers/music.controller.js';
import artistMiddleware from '../middlewares/auth.middleware.js';
import multer from 'multer';

const upload = multer({
    storage: multer.memoryStorage(),
});

const router = express.Router();


router.post('/upload', artistMiddleware.authArtist, upload.single('music'), musicController.createMusic);

router.post('/album', artistMiddleware.authArtist, musicController.createAlbum); 

router.get('/', artistMiddleware.authUser, musicController.getMusic);

router.get('/albums', artistMiddleware.authUser, musicController.getAlbums);

router.get('/albums/:id', artistMiddleware.authUser, musicController.getAlbumDetails);


export default router;