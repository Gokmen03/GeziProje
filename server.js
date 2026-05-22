const express = require('express');
const { Sequelize, DataTypes } = require('sequelize');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: './gezi_projesi.sqlite',
    logging: false
});

const User = sequelize.define('User', {
    name: DataTypes.STRING,
    email: { type: DataTypes.STRING, unique: true },
    password: DataTypes.STRING,
    phone: DataTypes.STRING,
    role: { type: DataTypes.STRING, defaultValue: 'user' }
});

const Tour = sequelize.define('Tour', {
    title: DataTypes.STRING,
    location: DataTypes.STRING,
    date: DataTypes.STRING,
    price: DataTypes.STRING,
    image: DataTypes.STRING,
    description: DataTypes.TEXT
});

// GİRİŞ VE KAYIT API'LERİ
app.post('/api/login', async (req, res) => {
    const { email, password } = req.body;
    const user = await User.findOne({ where: { email, password } });
    if (!user) return res.status(400).json({ message: 'Giriş hatalı!' });
    res.json({ user });
});

app.post('/api/register', async (req, res) => {
    try {
        const { name, email, phone, password, role } = req.body;
        const existing = await User.findOne({ where: { email } });
        if (existing) return res.status(400).json({ message: 'Bu e-posta kullanımda.' });
        
        await User.create({ name, email, phone, password, role: role || 'user' });
        res.json({ message: 'Kayıt başarılı!' });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// ÜYE API'LERİ (ADMİN İÇİN)
app.get('/api/users', async (req, res) => {
    const users = await User.findAll();
    res.json(users);
});

app.delete('/api/users/:id', async (req, res) => {
    try {
        await User.destroy({ where: { id: req.params.id } });
        res.json({ message: 'Kullanıcı silindi' });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// TUR API'LERİ
app.get('/api/tours', async (req, res) => {
    const tours = await Tour.findAll();
    res.json(tours);
});

app.post('/api/tours', async (req, res) => {
    const tour = await Tour.create(req.body);
    res.json(tour);
});

app.delete('/api/tours/:id', async (req, res) => {
    try {
        await Tour.destroy({ where: { id: req.params.id } });
        res.json({ message: 'Tur silindi' });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// SUNUCUYU BAŞLAT
sequelize.sync().then(async () => {
    const admin = await User.findOne({ where: { email: 'admin@gezi.com' } });
    if (!admin) await User.create({ name: 'Admin', email: 'admin@gezi.com', password: '123', role: 'admin' });
    app.listen(3000, () => console.log("Sunucu 3000 portunda!"));
});