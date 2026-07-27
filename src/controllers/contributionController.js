// backend/src/controllers/contributionController.js
import { Contribution } from '../models/Contribution.js';
import { Deposit } from '../models/Deposit.js';
import { User } from '../models/User.js';
import { calculateUserBalance } from '../services/contributionService.js';

export const getMyContributions = async (req, res, next) => {
  try {
    const contributions = await Contribution.findByUserId(req.user.id);
    res.json(contributions);
  } catch (error) {
    next(error);
  }
};

export const getContributionsByStatus = async (req, res, next) => {
  try {
    const { status } = req.params;
    const contributions = await Contribution.findByStatus(status);
    res.json(contributions);
  } catch (error) {
    next(error);
  }
};

export const getPendingContributions = async (req, res, next) => {
  try {
    const contributions = await Contribution.findByStatus('pending');
    res.json(contributions);
  } catch (error) {
    next(error);
  }
};

export const confirmContribution = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { admin_notes } = req.body;
    
    const contribution = await Contribution.updateStatus(id, 'confirmed', admin_notes);
    
    // Atualizar depósito relacionado
    if (contribution.deposit_id) {
      await Deposit.updateStatus(contribution.deposit_id, 'confirmed');
    }
    
    res.json({
      message: 'Contribuição confirmada com sucesso',
      contribution
    });
  } catch (error) {
    next(error);
  }
};

export const cancelContribution = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { admin_notes } = req.body;
    
    const contribution = await Contribution.updateStatus(id, 'cancelled', admin_notes);
    
    // Atualizar depósito relacionado
    if (contribution.deposit_id) {
      await Deposit.updateStatus(contribution.deposit_id, 'cancelled');
    }
    
    res.json({
      message: 'Contribuição cancelada com sucesso',
      contribution
    });
  } catch (error) {
    next(error);
  }
};

export const getContributionStats = async (req, res, next) => {
  try {

    const contributors = await Contribution.getContributorsCount();
    const available = await Contribution.getTotalAvailable();

    res.json({
      totalContributors: contributors,
      totalAvailable: available
    });

  } catch(error) {
    next(error);
  }
};

export const getMyProfile = async (req,res,next)=>{
  try {

    const contributor = await User.findById(req.user.id);

    const balance = await calculateUserBalance(req.user.id);


    res.json({
      ...contributor,
      ...balance
    });


  } catch(error){
    next(error);
  }
};