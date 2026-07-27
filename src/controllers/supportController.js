// backend/src/controllers/supportController.js
import { SupportRequest } from '../models/SupportRequest.js';
import { Transaction } from '../models/Transaction.js';
import { User } from '../models/User.js';
import { Contribution } from '../models/Contribution.js';
import supabase from '../config/database.js';

export const createSupportRequest = async (req, res, next) => {
  try {
    const { userId, reason, amount_requested } = req.body;
    
    // Verificar se usuário existe
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: 'Usuário não encontrado' });
    }
    
    const supportRequest = await SupportRequest.create({
      user_id: userId,
      reason,
      amount_requested,
      status: 'pending',
      is_active: true
    });
    
    res.status(201).json({
      message: 'Pedido de apoio criado com sucesso',
      supportRequest
    });
  } catch (error) {
    next(error);
  }
};

export const getPendingSupportRequests = async (req, res, next) => {
  try {
    const requests = await SupportRequest.getAllActive();
    res.json(requests);
  } catch (error) {
    next(error);
  }
};

export const getAttendedSupportRequests = async (req, res, next) => {
  try {
    const requests = await SupportRequest.getAllAttended();
    res.json(requests);
  } catch (error) {
    next(error);
  }
};

export const getSupportRequestDetails = async (req, res, next) => {
  try {
    const { id } = req.params;
    const request = await SupportRequest.findById(id);
    
    if (!request) {
      return res.status(404).json({ error: 'Pedido não encontrado' });
    }
    
    // Obter transações relacionadas
    const transactions = await Transaction.findBySupportRequest(id);
    
    res.json({
      ...request,
      transactions
    });
  } catch (error) {
    next(error);
  }
};

export const supportNeedy = async (req,res,next)=>{
try {

const {supportRequestId, amount}=req.body;


const supportRequest = await SupportRequest.findById(
supportRequestId
);


if(!supportRequest || !supportRequest.is_active){
return res.status(404).json({
error:"Pedido não encontrado"
});
}



const contributors = await User.findAll({
role:"contributor"
});


let balances=[];


for(const contributor of contributors){

const totalContributed =
await Contribution.getTotalByUser(contributor.id);


const totalSpent =
await Transaction.getTotalByUser(contributor.id);


const balance =
Number(totalContributed)-Number(totalSpent);



if(balance>0){

balances.push({
id:contributor.id,
balance
});

}

}



const totalAvailable =
balances.reduce(
(sum,c)=>sum+c.balance,
0
);



if(totalAvailable < Number(amount)){

return res.status(400).json({
error:"Saldo insuficiente",
available:totalAvailable
});

}



let remaining =
Number(amount);


let transactions=[];



// 1 - Primeiro desconta do próprio necessitado

const owner =
balances.find(
c=>c.id===supportRequest.user_id
);



if(owner){

const deduction =
Math.min(
owner.balance,
remaining
);



if(deduction>0){

const transaction =
await Transaction.create({

support_request_id:supportRequestId,

from_user_id:owner.id,

amount:deduction,

type:"support"

});


transactions.push(transaction);


owner.balance-=deduction;


remaining-=deduction;

}


}





// 2 - Depois divide o restante pelos outros

while(remaining>0){


const available =
balances.filter(
c=>c.balance>0 &&
c.id!==supportRequest.user_id
);



if(available.length===0){
break;
}



let share =
Math.floor(
remaining / available.length
);



if(share<=0){
share=remaining;
}



for(const contributor of available){


if(remaining<=0)
break;



const deduction =
Math.min(
share,
contributor.balance,
remaining
);



if(deduction>0){


const transaction =
await Transaction.create({

support_request_id:supportRequestId,

from_user_id:contributor.id,

amount:deduction,

type:"support"

});


transactions.push(transaction);


contributor.balance-=deduction;

remaining-=deduction;


}


}



}





const totalReceived =
transactions.reduce(
(sum,t)=>sum+Number(t.amount),
0
);




// atualizar pedido

await SupportRequest.update(
supportRequestId,
{
amount_received:totalReceived,
status:"attended",
is_active:false
}
);



return res.json({

message:"Apoio realizado com sucesso",

transactions,

totalReceived

});



}
catch(error){

next(error);

}

};

export const getSupportStats = async (req, res, next) => {
  try {
    const pendingTotal = await SupportRequest.getTotalPendingAmount();
    
    const { data: attended } = await supabase
      .from('support_requests')
      .select('amount_received')
      .eq('status', 'attended');
    
    const totalAttended = attended.reduce(
      (sum, item) => sum + parseFloat(item.amount_received || 0), 0
    );
    
    res.json({
      pending: pendingTotal,
      attended: totalAttended,
      totalRequests: pendingTotal + attended.length
    });
  } catch (error) {
    next(error);
  }
};

export const searchSupportRequests = async (req, res, next) => {
  try {
    const { query } = req.query;
    
    if (!query) {
      return res.status(400).json({ error: 'Termo de pesquisa é obrigatório' });
    }
    
    const { data, error } = await supabase
      .from('support_requests')
      .select(`
        *,
        users!user_id(
          name,
          email,
          phone,
          avatar_url
        )
      `)
      .textSearch('users.name', query)
      .eq('is_active', true);
    
    if (error) throw error;
    
    res.json(data);
  } catch (error) {
    next(error);
  }
};

export const getContributors = async (req, res, next) => {
  try {
    const contributors = await User.findAll({ role: 'contributor' });

    const result = await Promise.all(
      contributors.map(async (user) => {
        const totalContributed = await Contribution.getTotalByUser(user.id);
        const totalSpent = await Transaction.getTotalByUser(user.id);

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          avatar_url: user.avatar_url,
          balance: Math.max(0, totalContributed - totalSpent)
        };
      })
    );

    res.json(result);
  } catch (error) {
    next(error);
  }
};