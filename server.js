require('dotenv').config(); // যদি .env ফাইল ব্যবহার করতে চাও
const express = require('express');
const TelegramBot = require('node-telegram-bot-api');
const fs = require('fs');
const path = require('path');
const multer = require('multer');

const app = express();
const PORT = process.env.PORT || 3000;

// --- Configuration ---
const BOT_TOKEN = '8632404580:AAEkqGEo61Dkno0al6Xk5Wubco_INtho6oo'; 
const CHANNEL_CHAT_ID = '@-1005842151430'; // @ সহ দিন, যেমন: @mychannel

const bot = new TelegramBot(BOT_TOKEN, { polling: false });

// File Storage Setup
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const dir = './uploads';
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir);
        }
        cb(null, dir);
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + '-' + file.originalname);
    }
});

const upload = multer({ storage: storage });

app.use(express.static(path.join(__dirname, 'public')));

// API Endpoint for receiving video from the mobile app
app.post('/upload', upload.single('videoFile'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).send('No file uploaded.');
        }

        const filePath = req.file.path;
        
        // Send video to Telegram Channel
        await bot.sendVideo(CHANNEL_CHAT_ID, fs.createReadStream(filePath), {
            caption: `🎥 New Capture\n⏱️ Time: ${new Date().toLocaleString()}\n📍 Device ID: Anonymous`,
            parse_mode: 'HTML'
        });

        // Delete local file after sending to save space
        fs.unlinkSync(filePath);

        res.json({ success: true, message: 'Video sent successfully!' });

    } catch (error) {
        console.error('Error uploading:', error);
        res.status(500).json({ success: false, message: error.message });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
