import {Router} from 'express';import bcrypt from 'bcryptjs';import jwt from 'jsonwebtoken';import {pool} from '../db.js';
const r=Router();
r.post('/login',async(req,res)=>{try{const{email,password}=req.body;const [rows]=await pool.query('SELECT id,name,email,password_hash,role FROM users WHERE email=?',[email]);if(!rows.length||!await bcrypt.compare(password,rows[0].password_hash))return res.status(401).json({message:'Incorrect email or password'});const u=rows[0];const token=jwt.sign({id:u.id,name:u.name,email:u.email,role:u.role},process.env.JWT_SECRET,{expiresIn:'8h'});res.json({token,user:{id:u.id,name:u.name,email:u.email,role:u.role}})}catch(e){res.status(500).json({message:e.message})}});
r.get('/me',(req,res)=>res.json(req.user));export default r;
