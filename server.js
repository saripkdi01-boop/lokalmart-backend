require('dotenv').config();
const express = require('express');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static('public'));

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

app.post('/api/generate-all', async (req, res) => {
  try {
    const { namaBarang, harga, lokasi, kondisi, noWa } = req.body;
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const prompt = `Kamu adalah pakar marketing digital Sultra. Buatkan paket promosi jualan lengkap untuk:
    - Nama Barang: ${namaBarang}
    - Harga: ${harga}
    - Lokasi: ${lokasi}
    - Kondisi: ${kondisi}

    Berikan output dalam bentuk JSON persis dengan format ini (tanpa markdown backtick tambahan):
    {
      "captionFB": "Caption menarik AIDA untuk FB Marketplace & WA Group",
      "scriptTikTok": "Script video TikTok/Reels durasi 15 detik (Visual & Dubbing)",
      "hashtags": "#JualBeliKendari #InfoKendari #Sultra"
    }`;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text().replace(/```json|```/g, '').trim();
    const dataAI = JSON.parse(responseText);

    // Format nomor WA ke 62
    let formattedWa = noWa.replace(/[^0-9]/g, '');
    if (formattedWa.startsWith('0')) {
      formattedWa = '62' + formattedWa.slice(1);
    }

    const waMessage = encodeURIComponent(`Halo, saya tertarik dengan ${namaBarang} (${harga}) lokasi ${lokasi} yang diposting di LokalMart Sultra. Apakah masih ada?`);
    const waLink = `https://wa.me/${formattedWa}?text=${waMessage}`;

    res.json({
      success: true,
      data: {
        ...dataAI,
        waLink
      }
    });

  } catch (error) {
    console.error("Error AI:", error);
    res.status(500).json({ success: false, message: "Gagal memproses data AI" });
  }
});

app.listen(PORT, () => {
  console.log(`Server LokalMart V2 berjalan di http://localhost:${PORT}`);
});
