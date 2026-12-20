import assert from "node:assert/strict";
import { generateKeyPair, SignJWT } from "jose";
import { verifyGoogleOwner } from "../src/lib/staff/google-verify.ts";

const {privateKey,publicKey}=await generateKeyPair("RS256");
const untrusted=(await generateKeyPair("RS256")).privateKey;
const client="fixture.apps.googleusercontent.com", email="owner@example.test", nonce="fixture-nonce";
const fixture={iss:"https://accounts.google.com",aud:client,sub:"fixture-owner",email,email_verified:true,nonce,iat:Math.floor(Date.now()/1000),exp:Math.floor(Date.now()/1000)+60};
const make=(patch={},key=privateKey)=>new SignJWT({...fixture,...patch}).setProtectedHeader({alg:"RS256"}).sign(key);
const check=token=>verifyGoogleOwner(token,client,email,nonce,async()=>publicKey);
await check(await make());
for(const patch of [
  {iss:"https://other.example.test"}, {aud:"another.apps.googleusercontent.com"}, {exp:1}, {nonce:"wrong"}, {email:"other@example.test"}, {email_verified:false}, {sub:""}, {azp:"another.apps.googleusercontent.com"}, {aud:[client,"another"]},
]) await assert.rejects(check(await make(patch)));
await assert.rejects(check(await make({},untrusted)));
console.log("OIDC verify: issuer, audience, expiry, nonce, verified exact owner, subject and signature.");
