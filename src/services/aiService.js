import { getAIModel } from '../config/google-ai.js';

export const processDepositWithAI = async (proofText, fileBuffer, mimeType) => {
  try {

    const model = getAIModel();

    const prompt = `
        Analise o comprovativo de pagamento anexado.
        Extraia os dados solicitados. Se um campo não existir na imagem, retorne explicitamente null.

        Retorne APENAS um objeto JSON válido (sem markdown, sem explicações):
        {
        "amount": "valor numérico",
        "reference": "código",
        "date": "data"
        }
        `;

    const parts = [
      {
        text: prompt
      }
    ];


    // Se veio imagem, enviar diretamente para IA
    if (fileBuffer) {
      parts.push({
        inlineData: {
          data: fileBuffer.toString('base64'),
          mimeType: mimeType || 'image/jpeg' // Garanta um fallback
        }
      });
    }


    // Caso seja texto
    if (proofText) {

      parts.push({
        text: `
Texto do comprovativo:

${proofText}
`
      });

    }

    console.log({
      tamanho: fileBuffer?.length,
      mime: mimeType,
      temImagem: !!fileBuffer
    });
    const result = await model.generateContent(parts);


    const response = await result.response;

    const text = response.text();


    console.log("RESPOSTA IA:", text);


    const jsonMatch = text.match(/\{[\s\S]*\}/);


    if (jsonMatch) {

      const parsed = JSON.parse(jsonMatch[0]);


      return {

        amount: parsed.amount || null,

        reference: parsed.reference || null,

        date: parsed.date || null,

        raw: text

      };

    }


    return {
      amount: null,
      reference: null,
      date: null,
      raw: text
    };


  } catch (error) {

    console.error(
      "Erro IA:",
      error
    );

    throw error;

  }
};