import musicModel from '../model/music.model.js';
import albumModel from '../model/album.model.js';
import storageService from '../services/storage.service.js';

async function createMusic(req, res) {
    try {    
        const { title } = req.body;
        const file = req.file;

        const result = await storageService.uploadFile(file.buffer.toString('base64'));

        const music = await musicModel.create({
            uri: result.url,
            title,
            artist: req.user.id,
        })

        res.status(201).json({ message: "Music created successfully", music :{
            id: music._id,
            title: music.title,
            uri: music.uri,
            artist: music.artist,
        } });

    } catch (err) {
        return res.status(500).json({ message: "Internal Server Error", error: err.message });
    }
    
   
}

async function createAlbum(req, res) {
    try{
        const { title, musics } = req.body;

        const album = await albumModel.create({
            title,
            artist: req.user.id,
            musics: musics,
        })

        res.status(201).json({ message: "Album created successfully", album: {
            id: album._id,
            title: album.title,
            artist: album.artist,
            musics: album.musics,
        } });
    } catch (err) {
        return res.status(500).json({ message: "Internal Server Error", error: err.message });
    }
}

async function getMusic(req, res) {
    const musics = await musicModel.find().limit(2).populate('artist', 'username');

    res.status(200).json({
        message: "Musics retrieved successfully",
        musics: musics
    })
}

async function getAlbums(req, res) {
try {
   const albums = await albumModel.find().select('title artist').populate('artist', 'username');

    res.status(200).json({
        message: "Albums retrieved successfully",
        albums: albums
    })
} catch (err) {    
    return res.status(500).json({ message: "Internal Server Error", error: err.message 
    });
 }
}

async function getAlbumDetails(req, res) {
    const { id } = req.params;

    try {
        const album = await albumModel.findById(id).populate('artist', 'username').populate('musics');

        return res.status(200).json({
            message: "Album details retrieved successfully",
            album: album
        })
    } catch (err) {
        return res.status(500).json({ message: "Internal Server Error", error: err.message });
    }
}

export default {
    createMusic,
    createAlbum,
    getMusic,
    getAlbums,
    getAlbumDetails
};