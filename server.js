// server.js - Node.js Backend Server with MongoDB
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
app.use('/uploads', express.static('uploads'));

// Create uploads directory if it doesn't exist
if (!fs.existsSync('uploads')) {
    fs.mkdirSync('uploads');
}

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/lost-found-db';

mongoose.connect(MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true
})
.then(() => console.log('✅ MongoDB Connected Successfully'))
.catch(err => console.error('❌ MongoDB Connection Error:', err));

// User Schema
const userSchema = new mongoose.Schema({
    userId: {
        type: String,
        required: true,
        unique: true
    },
    name: String,
    email: String,
    phone: String,
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// Item Schema (for both lost and found items)
const itemSchema = new mongoose.Schema({
    itemId: {
        type: String,
        required: true,
        unique: true
    },
    type: {
        type: String,
        enum: ['lost', 'found'],
        required: true
    },
    itemName: {
        type: String,
        required: true
    },
    category: {
        type: String,
        required: true,
        enum: ['Electronics', 'Accessories', 'Bags', 'Clothing', 'Documents', 'Keys', 'Wallets', 'Jewelry', 'Books', 'Other']
    },
    location: {
        type: String,
        required: true
    },
    date: {
        type: Date,
        required: true
    },
    description: {
        type: String,
        required: true
    },
    contactName: {
        type: String,
        required: true
    },
    contactEmail: {
        type: String,
        required: true
    },
    contactPhone: String,
    userId: {
        type: String,
        required: true
    },
    status: {
        type: String,
        enum: ['active', 'resolved', 'expired'],
        default: 'active'
    },
    imageUrl: String,
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

// Match Schema (to store potential matches)
const matchSchema = new mongoose.Schema({
    lostItemId: {
        type: String,
        required: true
    },
    foundItemId: {
        type: String,
        required: true
    },
    matchScore: {
        type: Number,
        required: true
    },
    status: {
        type: String,
        enum: ['pending', 'confirmed', 'rejected'],
        default: 'pending'
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// Create Models
const User = mongoose.model('User', userSchema);
const Item = mongoose.model('Item', itemSchema);
const Match = mongoose.model('Match', matchSchema);

// File Upload Configuration
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'uploads/');
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, 'item-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
    fileFilter: function (req, file, cb) {
        const filetypes = /jpeg|jpg|png|gif|webp/;
        const mimetype = filetypes.test(file.mimetype);
        const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
        
        if (mimetype && extname) {
            return cb(null, true);
        }
        cb(new Error('Only image files are allowed!'));
    }
});

// =============================================
// API ROUTES
// =============================================

// Health Check
app.get('/api/health', (req, res) => {
    res.json({ 
        status: 'OK', 
        message: 'Lost & Found API is running',
        timestamp: new Date()
    });
});

// =============================================
// USER ROUTES
// =============================================

// Create or Get User
app.post('/api/users', async (req, res) => {
    try {
        const { userId, name, email, phone } = req.body;
        
        let user = await User.findOne({ userId });
        
        if (!user) {
            user = new User({ userId, name, email, phone });
            await user.save();
        }
        
        res.status(201).json({ success: true, user });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Get User by ID
app.get('/api/users/:userId', async (req, res) => {
    try {
        const user = await User.findOne({ userId: req.params.userId });
        
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }
        
        res.json({ success: true, user });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// =============================================
// ITEM ROUTES
// =============================================

// Post Lost Item
app.post('/api/items/lost', upload.single('image'), async (req, res) => {
    try {
        const itemData = {
            itemId: 'item_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
            type: 'lost',
            itemName: req.body.itemName,
            category: req.body.category,
            location: req.body.location,
            date: new Date(req.body.date),
            description: req.body.description,
            contactName: req.body.contactName,
            contactEmail: req.body.contactEmail,
            contactPhone: req.body.contactPhone,
            userId: req.body.userId,
            status: 'active'
        };
        
        if (req.file) {
            itemData.imageUrl = `/uploads/${req.file.filename}`;
        }
        
        const item = new Item(itemData);
        await item.save();
        
        // Find potential matches
        const matches = await findMatches(item);
        
        res.status(201).json({ 
            success: true, 
            item,
            matches: matches.length,
            potentialMatches: matches
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Post Found Item
app.post('/api/items/found', upload.single('image'), async (req, res) => {
    try {
        const itemData = {
            itemId: 'item_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
            type: 'found',
            itemName: req.body.itemName,
            category: req.body.category,
            location: req.body.location,
            date: new Date(req.body.date),
            description: req.body.description,
            contactName: req.body.contactName,
            contactEmail: req.body.contactEmail,
            contactPhone: req.body.contactPhone,
            userId: req.body.userId,
            status: 'active'
        };
        
        if (req.file) {
            itemData.imageUrl = `/uploads/${req.file.filename}`;
        }
        
        const item = new Item(itemData);
        await item.save();
        
        // Find potential matches
        const matches = await findMatches(item);
        
        res.status(201).json({ 
            success: true, 
            item,
            matches: matches.length,
            potentialMatches: matches
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Get All Items
app.get('/api/items', async (req, res) => {
    try {
        const { type, category, location, status, userId, limit } = req.query;
        
        let query = {};
        
        if (type) query.type = type;
        if (category) query.category = category;
        if (location) query.location = location;
        if (status) query.status = status;
        if (userId) query.userId = userId;
        
        let itemsQuery = Item.find(query).sort({ createdAt: -1 });
        
        if (limit) {
            itemsQuery = itemsQuery.limit(parseInt(limit));
        }
        
        const items = await itemsQuery;
        
        res.json({ success: true, count: items.length, items });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Get Item by ID
app.get('/api/items/:itemId', async (req, res) => {
    try {
        const item = await Item.findOne({ itemId: req.params.itemId });
        
        if (!item) {
            return res.status(404).json({ success: false, message: 'Item not found' });
        }
        
        res.json({ success: true, item });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Update Item
app.put('/api/items/:itemId', async (req, res) => {
    try {
        const item = await Item.findOne({ itemId: req.params.itemId });
        
        if (!item) {
            return res.status(404).json({ success: false, message: 'Item not found' });
        }
        
        // Update fields
        Object.keys(req.body).forEach(key => {
            if (req.body[key] !== undefined) {
                item[key] = req.body[key];
            }
        });
        
        item.updatedAt = new Date();
        await item.save();
        
        res.json({ success: true, item });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Delete Item
app.delete('/api/items/:itemId', async (req, res) => {
    try {
        const item = await Item.findOne({ itemId: req.params.itemId });
        
        if (!item) {
            return res.status(404).json({ success: false, message: 'Item not found' });
        }
        
        // Delete image file if exists
        if (item.imageUrl) {
            const imagePath = path.join(__dirname, item.imageUrl);
            if (fs.existsSync(imagePath)) {
                fs.unlinkSync(imagePath);
            }
        }
        
        await Item.deleteOne({ itemId: req.params.itemId });
        
        res.json({ success: true, message: 'Item deleted successfully' });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// =============================================
// MATCHING ROUTES
// =============================================

// Get Matches for an Item
app.get('/api/matches/:itemId', async (req, res) => {
    try {
        const item = await Item.findOne({ itemId: req.params.itemId });
        
        if (!item) {
            return res.status(404).json({ success: false, message: 'Item not found' });
        }
        
        const matches = await findMatches(item);
        
        res.json({ success: true, count: matches.length, matches });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Get All Matches
app.get('/api/matches', async (req, res) => {
    try {
        const matches = await Match.find()
            .sort({ matchScore: -1, createdAt: -1 })
            .limit(100);
        
        // Populate with actual item data
        const populatedMatches = await Promise.all(
            matches.map(async (match) => {
                const lostItem = await Item.findOne({ itemId: match.lostItemId });
                const foundItem = await Item.findOne({ itemId: match.foundItemId });
                
                return {
                    ...match.toObject(),
                    lostItem,
                    foundItem
                };
            })
        );
        
        res.json({ success: true, count: populatedMatches.length, matches: populatedMatches });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Update Match Status
app.put('/api/matches/:matchId', async (req, res) => {
    try {
        const match = await Match.findById(req.params.matchId);
        
        if (!match) {
            return res.status(404).json({ success: false, message: 'Match not found' });
        }
        
        match.status = req.body.status;
        await match.save();
        
        res.json({ success: true, match });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// =============================================
// STATISTICS ROUTES
// =============================================

// Get Dashboard Statistics
app.get('/api/stats', async (req, res) => {
    try {
        const lostCount = await Item.countDocuments({ type: 'lost', status: 'active' });
        const foundCount = await Item.countDocuments({ type: 'found', status: 'active' });
        const matchCount = await Match.countDocuments({ status: 'pending' });
        const resolvedCount = await Item.countDocuments({ status: 'resolved' });
        
        const categoryStats = await Item.aggregate([
            { $match: { status: 'active' } },
            { $group: { _id: '$category', count: { $sum: 1 } } },
            { $sort: { count: -1 } }
        ]);
        
        const locationStats = await Item.aggregate([
            { $match: { status: 'active' } },
            { $group: { _id: '$location', count: { $sum: 1 } } },
            { $sort: { count: -1 } }
        ]);
        
        res.json({
            success: true,
            stats: {
                lostItems: lostCount,
                foundItems: foundCount,
                potentialMatches: matchCount,
                resolvedItems: resolvedCount,
                totalActive: lostCount + foundCount,
                categoryBreakdown: categoryStats,
                locationBreakdown: locationStats
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// =============================================
// HELPER FUNCTIONS
// =============================================

// Matching Algorithm
async function findMatches(newItem) {
    const compareItems = newItem.type === 'lost' 
        ? await Item.find({ type: 'found', status: 'active' })
        : await Item.find({ type: 'lost', status: 'active' });
    
    const matches = [];
    
    for (const item of compareItems) {
        let score = 0;
        
        // Category match (40 points)
        if (item.category === newItem.category) score += 40;
        
        // Location match (30 points)
        if (item.location === newItem.location) score += 30;
        
        // Date proximity (20 points)
        const dateDiff = Math.abs(new Date(item.date) - new Date(newItem.date));
        const daysDiff = dateDiff / (1000 * 60 * 60 * 24);
        if (daysDiff <= 7) score += 20;
        else if (daysDiff <= 14) score += 10;
        
        // Description similarity (10 points)
        const similarity = calculateTextSimilarity(item.description, newItem.description);
        score += similarity * 10;
        
        if (score >= 50) {
            const matchData = {
                score: score,
                lostItemId: newItem.type === 'lost' ? newItem.itemId : item.itemId,
                foundItemId: newItem.type === 'found' ? newItem.itemId : item.itemId,
                lostItem: newItem.type === 'lost' ? newItem : item,
                foundItem: newItem.type === 'found' ? newItem : item
            };
            
            matches.push(matchData);
            
            // Save match to database
            const existingMatch = await Match.findOne({
                lostItemId: matchData.lostItemId,
                foundItemId: matchData.foundItemId
            });
            
            if (!existingMatch) {
                const newMatch = new Match({
                    lostItemId: matchData.lostItemId,
                    foundItemId: matchData.foundItemId,
                    matchScore: score
                });
                await newMatch.save();
            }
        }
    }
    
    return matches.sort((a, b) => b.score - a.score);
}

// Text Similarity Calculation
function calculateTextSimilarity(text1, text2) {
    const words1 = text1.toLowerCase().split(/\s+/);
    const words2 = text2.toLowerCase().split(/\s+/);
    
    const commonWords = words1.filter(word => words2.includes(word));
    const totalWords = new Set([...words1, ...words2]).size;
    
    return commonWords.length / totalWords;
}

// =============================================
// START SERVER
// =============================================

app.listen(PORT, () => {
    console.log(`
    ╔═══════════════════════════════════════════════════╗
    ║   🚀 Lost & Found API Server is Running!        ║
    ║                                                   ║
    ║   📍 Server: http://localhost:${PORT}              ║
    ║   📊 Database: MongoDB                           ║
    ║   ✅ Status: Active                               ║
    ╚═══════════════════════════════════════════════════╝
    `);
});

// Error Handling
process.on('unhandledRejection', (err) => {
    console.error('Unhandled Rejection:', err);
});

module.exports = app;
