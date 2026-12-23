import type { Request, Response } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { userRepository } from "../repositories/UserRepository.js";

const registerSchema = z.object({
  name: z.string().min(2, "Nome precisa ter pelo menos 2 caracteres"),
  email: z.string().email("E-mail inválido"),
  password: z.string().min(6, "Senha precisa ter pelo menos 6 caracteres"),
});

const loginSchema = z.object({
  email: z.string().email("E-mail inválido"),
  password: z.string().min(1, "Senha é obrigatória"),
});

const authController = {
  async register(req: Request, res: Response) {
    try {
      const { name, email, password } = registerSchema.parse(req.body);

      const existingUser = await userRepository.findByEmail(email);
      if (existingUser) {
        res.status(409).json({ error: "E-mail já cadastrado" });
        return;
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const user = await userRepository.create({
        name,
        email,
        password: hashedPassword,
      });

      res.status(201).json(user);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: error.flatten().fieldErrors });
        return;
      }

      res.status(500).json({ error: "Erro interno ao cadastrar usuário" });
    }
  },

  async login(req: Request, res: Response) {
    try {
      const { email, password } = loginSchema.parse(req.body);

      const user = await userRepository.findByEmail(email);
      if (!user) {
        res.status(401).json({ error: "E-mail ou senha inválidos" });
        return;
      }

      const passwordMatch = await bcrypt.compare(password, user.password);
      if (!passwordMatch) {
        res.status(401).json({ error: "E-mail ou senha inválidos" });
        return;
      }

      const secret = process.env.JWT_SECRET;
      if (!secret) {
        res.status(500).json({ error: "JWT_SECRET não configurado" });
        return;
      }

      const token = jwt.sign({ sub: user.id }, secret, {
        expiresIn: Number(process.env.JWT_SECRET),
      });

      res.json({
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
        },
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: error.flatten().fieldErrors });
        return;
      }

      res.status(500).json({ error: "Erro interno ao realizar login" });
    }
  },
};

export { authController };
