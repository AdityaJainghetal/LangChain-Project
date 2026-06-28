import express from 'express';
import dotenv from 'dotenv';
dotenv.config();

const port = process.env.PORT || 5000;

const app = express();

app.get('/', (req, res) => {
    return res.status(200).json({ message: 'Hello from docker phase2' });
});

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});


// docker build -t test .(path to docker file)