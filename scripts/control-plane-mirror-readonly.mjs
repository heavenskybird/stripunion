// Identity-only GET acceptance. Never logs identities or performs authority/database writes.
import fs from 'node:fs/promises';
import crypto from 'node:crypto';
import { pathToFileURL } from 'node:url';
import {controlPlaneConfig,selectAllIdentities} from '../ops/control-plane/client.mjs';
export function identityFingerprint(rows,key) {
  const ids=rows.map(row=>row[key]).sort((a,b)=>Buffer.compare(Buffer.from(a),Buffer.from(b)));
  const serialized=ids.map(id=>Buffer.byteLength(id,'utf8')+':'+id).join('');
  return {count:ids.length,md5:crypto.createHash('md5').update(serialized,'utf8').digest('hex')};
}
async function main() {
  const modeUrl=new URL('../ops/control-plane/mode.json',import.meta.url);
  const before=await fs.readFile(modeUrl);
  const config=controlPlaneConfig();
  const tables=[['content_jobs','job_id'],['publications','publication_id'],['growth_opportunities','opportunity_id'],['affiliate_offers','offer_id']];
  const fingerprints={};
  for(const [table,key] of tables)fingerprints[table]=identityFingerprint(await selectAllIdentities(config,table,key),key);
  const after=await fs.readFile(modeUrl);
  if(!before.equals(after))throw Error('MIRROR_ACCEPTANCE_MODE_CHANGED');
  const mode=JSON.parse(before).mode;
  if(mode!=='shadow')throw Error('MIRROR_ACCEPTANCE_EXPECTED_SHADOW');
  console.log('CONTROL_PLANE_MIRROR_READONLY '+JSON.stringify({sourceSha:process.env.GITHUB_SHA||'LOCAL',checkedAt:new Date().toISOString(),fingerprints,mode,modeSha256:crypto.createHash('sha256').update(before).digest('hex'),modeUnchanged:true,databaseWrites:0,authorityPromotionAllowed:false,consistency:'REPEATED_IDENTITY_SCAN_NOT_TRANSACTIONAL'}));
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)main().catch(()=>{console.error('CONTROL_PLANE_MIRROR_READONLY_FAILED');process.exitCode=1;});
