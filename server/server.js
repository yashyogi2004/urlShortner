const express = require('express');
const app = express();
const dotenv = require('dotenv');
const connectDB = require('./db/connection');
const urlRoutes = require('./routes/urlRoutes');
const cors = require('cors');
app.use(cors(
  {
    origin: '*'
  }
));
connectDB();
dotenv.config();
const PORT = process.env.PORT || 3000;
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/api', urlRoutes);
app.get('/', (req, res) => {
    res.send('Welcome to the URL Shortener Service!');
});

 

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});