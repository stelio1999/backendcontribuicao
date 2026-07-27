// backend/src/controllers/depositController.js
import { Deposit } from '../models/Deposit.js';
import { Contribution } from '../models/Contribution.js';
import { uploadToCloudinary } from '../middleware/upload.js';
import { processDepositWithAI } from '../services/aiService.js';

export const createDeposit = async (req, res, next) => {
  try {

    console.log("BODY RECEBIDO:", req.body);
    console.log("FILE RECEBIDO:", req.file);

    const { method, amount, reference, proof_text } = req.body;
    if (!amount || amount === 'null' || amount === 'NaN') {
      return res.status(400).json({ message: "Valor do depósito não identificado." });
    }

    let extractedAmount = amount;
    let extractedReference = reference;
    let extractedDate = null;

    const userId = req.user.id;

    let proofUrl = null;

    // Upload do arquivo se existir
    if (req.file) {
      const result = await uploadToCloudinary(req.file.buffer, {
        resource_type: 'auto'
      });
      proofUrl = result.secure_url;
    }

    const deposit = await Deposit.create({
      user_id: userId,
      method,
      amount: Number(amount),
      reference: reference || null,
      proof_url: proofUrl,
      proof_text: proof_text || null,
      status: 'pending'
    });

    res.status(201).json({
      message: 'Depósito criado com sucesso. Aguardando análise.',
      deposit
    });
  } catch (error) {
    next(error);
  }
};

export const analyzeDepositWithAI = async (req, res, next) => {
  console.log("DEBUG: req.file no controller:", req.file); // VEJA ISSO NO TERMINAL
  try {


    const { proof_text } = req.body;


    const result = await processDepositWithAI(
      proof_text,
      req.file?.buffer,
      req.file?.mimetype
    );


    res.json(result);


  } catch (error) {

    next(error);

  }

};

export const getMyDeposits = async (req, res, next) => {
  try {
    const deposits = await Deposit.findByUserId(req.user.id);
    res.json(deposits);
  } catch (error) {
    next(error);
  }
};

export const getDepositsByStatus = async (req, res, next) => {
  try {
    const { status } = req.params;
    const deposits = await Deposit.findByStatus(status);
    res.json(deposits);
  } catch (error) {
    next(error);
  }
};

export const confirmDeposit = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { admin_notes } = req.body;

    const deposit = await Deposit.updateStatus(id, 'confirmed', admin_notes);

    // Criar contribuição
    await Contribution.create({
      user_id: deposit.user_id,
      amount: deposit.amount,
      status: 'confirmed',
      deposit_id: deposit.id
    });

    res.json({
      message: 'Depósito confirmado com sucesso',
      deposit
    });
  } catch (error) {
    next(error);
  }
};

export const cancelDeposit = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { admin_notes } = req.body;

    const deposit = await Deposit.updateStatus(id, 'cancelled', admin_notes);

    res.json({
      message: 'Depósito cancelado com sucesso',
      deposit
    });
  } catch (error) {
    next(error);
  }
};

export const getDepositStats = async (req, res, next) => {
  try {
    const pendingTotal = await Deposit.getTotalByStatus('pending');
    const confirmedTotal = await Deposit.getTotalByStatus('confirmed');
    const cancelledTotal = await Deposit.getTotalByStatus('cancelled');

    res.json({
      pending: pendingTotal,
      confirmed: confirmedTotal,
      cancelled: cancelledTotal
    });
  } catch (error) {
    next(error);
  }
};

export const getDepositsByDateRange = async (req, res, next) => {
  try {
    const { startDate, endDate, status } = req.query;
    const deposits = await Deposit.getByDateRange(startDate, endDate, status);
    res.json(deposits);
  } catch (error) {
    next(error);
  }
};

