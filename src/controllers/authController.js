// backend/src/controllers/authController.js
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import supabase from '../config/supabase.js';

export const register = async (req, res, next) => {
  try {
    console.log("BODY RECEBIDO:", req.body);
    const { name, email, password, phone } = req.body;

    // Verificar se usuário já existe
    const existingUser = await User.findByEmail(email);
    if (existingUser) {
      return res.status(400).json({ error: 'Email já registrado' });
    }

    // Hash da senha
    const hashedPassword = await bcrypt.hash(password, 10);

    // Criar usuário
    const user = await User.create({
      name,
      email,
      password_hash: hashedPassword,
      phone,
      role: 'contributor'
    });

    // Gerar token
    const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      message: 'Usuário registrado com sucesso',
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
      token
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Buscar usuário
    const user = await User.findByEmail(email);
    if (!user) {
      return res.status(401).json({ error: 'Credenciais inválidas' });
    }

    // Verificar senha
    const validPassword = await bcrypt.compare(password, user.password_hash);
    if (!validPassword) {
      return res.status(401).json({ error: 'Credenciais inválidas' });
    }

    // Gerar token
    const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      message: 'Login realizado com sucesso',
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
      token
    });
  } catch (error) {
    next(error);
  }
};

export const googleAuth = async (req, res, next) => {
  try {
    const { googleId, email, name, avatarUrl } = req.body;

    // Verificar se usuário existe pelo Google ID
    let user = await supabase
      .from('users')
      .select('*')
      .eq('google_id', googleId)
      .single();

    // Se não existe, verificar por email
    if (!user.data) {
      const existingUser = await User.findByEmail(email);
      
      if (existingUser) {
        // Atualizar usuário existente com Google ID
        user = await User.update(existingUser.id, { google_id: googleId });
      } else {
        // Criar novo usuário
        user = await User.create({
          name,
          email,
          google_id: googleId,
          avatar_url: avatarUrl,
          role: 'contributor'
        });
      }
    }

    // Gerar token
    const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      message: 'Login com Google realizado com sucesso',
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
      token
    });
  } catch (error) {
    next(error);
  }
};

export const refreshToken = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    
    // Verificar token
    const decoded = jwt.verify(refreshToken, process.env.JWT_SECRET);
    
    // Gerar novo token
    const token = jwt.sign(
      { userId: decoded.userId, email: decoded.email, role: decoded.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({ token });
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Token inválido ou expirado' });
    }
    next(error);
  }
};

export const logout = async (req, res) => {
  // Como estamos usando JWT, o logout é feito no frontend
  // Mas podemos implementar uma blacklist se necessário
  res.json({ message: 'Logout realizado com sucesso' });
};