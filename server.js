import express from 'express';
import dotenv from 'dotenv';
import { GoogleGenerativeAI } from '@google/generative-ai';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();
const app = express();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
app.use(express.json({limit:'12mb'}));
app.use(express.static(path.join(__dirname,'public')));
const modelName = process.env.GEMINI_MODEL || 'gemini-2.0-flash';
const ai = process.env.GEMINI_API_KEY ? new GoogleGenerativeAI(process.env.GEMINI_API_KEY) : null;

app.post('/api/ocr', async (req,res)=>{
  try {
    if(!ai) return res.status(503).json({error:'API key Gemini non configurata. Inseriscila nel file .env.'});
    const { image, mimeType } = req.body;
    if(!image || !mimeType) return res.status(400).json({error:'Immagine mancante.'});
    const model = ai.getGenerativeModel({model:modelName, generationConfig:{responseMimeType:'application/json'}});
    const result = await model.generateContent([
      {inlineData:{data:image,mimeType}},
      'Leggi la foto del Sudoku. Restituisci SOLO JSON nel formato {"grid": [[9 numeri], ...]}: matrice esattamente 9 righe e 9 colonne, usa 0 per caselle vuote. Non inventare cifre, non includere testo fuori dal JSON.'
    ]);
    const parsed=JSON.parse(result.response.text());
    if(!Array.isArray(parsed.grid)||parsed.grid.length!==9||parsed.grid.some(r=>!Array.isArray(r)||r.length!==9)) throw new Error('Formato matrice non valido');
    res.json({grid:parsed.grid.map(r=>r.map(n=>Number(n)||0))});
} catch(e){
  console.error("ERRORE OCR GEMINI:", e);
  res.status(500).json({error:'Riconoscimento non riuscito: '+e.message});
}
});
app.post('/api/explain', async(req,res)=>{
  try {
    if(!ai) return res.status(503).json({error:'API key Gemini non configurata.'});
    const {grid,row,col,value,reason}=req.body;
    const model=ai.getGenerativeModel({model:modelName,generationConfig:{responseMimeType:'application/json'}});
    const prompt=`Sudoku (0=cella vuota): ${JSON.stringify(grid)}. La mossa suggerita è riga ${row+1}, colonna ${col+1}, numero ${value}. Logica rilevata: ${reason}. Spiega in italiano, in modo breve e didattico, perché la mossa è valida. Restituisci JSON {"explanation":"..."}.`;
    const result=await model.generateContent(prompt); res.json(JSON.parse(result.response.text()));
  }catch(e){res.status(500).json({error:'Spiegazione non disponibile: '+e.message});}
});
app.listen(process.env.PORT||3000,()=>console.log(`Sudoku Tutor: http://localhost:${process.env.PORT||3000}`));
