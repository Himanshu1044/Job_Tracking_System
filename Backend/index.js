import express from 'express';
import bodyParser from 'body-parser';
import jobRoutes from './routes/jobRoutes.js';
import { getJobs } from './controllers/jobController.js';
import { dirname } from 'path';
import { fileURLToPath } from 'url';
import methodOverride from "method-override";

const __dirname = dirname(fileURLToPath(import.meta.url));

const app = express();
const port = 3000;

app.use(express.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(methodOverride("_method"));

app.set('view engine', 'ejs');
app.set('views', __dirname + '/../Frontend/views');


app.get('/', getJobs);
app.use('/jobs', jobRoutes);

app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});