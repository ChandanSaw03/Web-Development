import cors from "cors";


const app= express();

app.use(cors({
    origin: "http://localhost:5173"
}));