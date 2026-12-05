import test from 'node:test';
import assert from 'node:assert/strict';
import {generateKeyPairSync,sign} from 'node:crypto';
import {verifyGoogleJwt} from '../src/crypto.js';
const {privateKey,publicKey}=generateKeyPairSync('rsa',{modulusLength:2048});
const jwk={...publicKey.export({format:'jwk'}),alg:'RS256',use:'sig',kid:'test-key'},keys={keys:[jwk]},now=1800000000;
const options={audience:'mypad.apps.googleusercontent.com',nonce:'expected-nonce',now};
const claims={iss:'https://accounts.google.com',aud:options.audience,sub:'student123',email:'student@example.test',email_verified:true,name:'學生',iat:now-10,exp:now+3600,nonce:options.nonce};
function jwt(p=claims,h={alg:'RS256',kid:'test-key'}){const data=[h,p].map(o=>Buffer.from(JSON.stringify(o)).toString('base64url')).join('.');return data+'.'+sign('RSA-SHA256',Buffer.from(data),privateKey).toString('base64url');}
test('valid RSA Google-shaped token validates signature and claims',()=>assert.equal(verifyGoogleJwt(jwt(),keys,options).sub,'student123'));
test('altered signature, unsigned tokens, and unknown keys are rejected',()=>{
 const token=jwt(),parts=token.split('.');parts[1]=Buffer.from(JSON.stringify({...claims,sub:'attacker'})).toString('base64url');
 assert.throws(()=>verifyGoogleJwt(parts.join('.'),keys,options));
 assert.throws(()=>verifyGoogleJwt(jwt(claims,{alg:'none',kid:'test-key'}),keys,options));
 assert.throws(()=>verifyGoogleJwt(token,{keys:[]},options),e=>e.code==='KEY_UNKNOWN');
});
for(const [name,patch] of Object.entries({audience:{aud:'another-client'},issuer:{iss:'https://evil.example'},nonce:{nonce:'wrong'},expired:{exp:now},future:{iat:now+500},email:{email_verified:false},subject:{sub:''},authorizedParty:{azp:'wrong'}})){
 test('rejects invalid '+name,()=>assert.throws(()=>verifyGoogleJwt(jwt({...claims,...patch}),keys,options)));
}
