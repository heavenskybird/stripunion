import test from 'node:test';
import assert from 'node:assert/strict';
import { readBlogPublisherPrerequisites } from '../blog-readonly-readiness.mjs';
const env={WP_USERNAME:'PRIVATE_USER',WP_APP_PASSWORD:'PRIVATE_PASS',BLOG_OPERATOR_PUBLISH_ENABLED:'true',BLOG_AUTHORIZED_REVIEWERS:'Reviewer',GITHUB_ACTOR:'reviewer'};
test('actual publisher actor capability GET emits only booleans, never identity or write proof',async()=>{
 let calls=0;
 const r=await readBlogPublisherPrerequisites({env,fetchImpl:async(url,o)=>{calls++;assert.match(url,/users\/me\?context=edit&_fields=capabilities$/);assert.equal(o.method,'GET');assert.equal(o.redirect,'error');assert.ok(o.signal);return new Response(JSON.stringify({id:123,email:'PRIVATE_EMAIL',capabilities:{publish_posts:true,edit_posts:true,PRIVATE_CAPABILITY:true}}));}});
 assert.equal(calls,1);assert.equal(r.publishPosts,true);assert.equal(r.editPosts,true);assert.equal(r.operatorEnabled,true);assert.equal(r.currentActorAllowlisted,true);assert.equal(r.publicationTested,false);assert.equal(r.journalWriteCapability,'UNVERIFIED_NO_WRITE_ATTEMPT');assert.doesNotMatch(JSON.stringify(r),/PRIVATE|123/);
});
test('missing credentials make no provider request; no config or role defaults imply approval',async()=>{
 const r=await readBlogPublisherPrerequisites({env:{},fetchImpl:async()=>assert.fail('network')});assert.equal(r.publishPosts,null);assert.equal(r.operatorEnabled,false);assert.equal(r.currentActorAllowlisted,false);
});
test('refused/invalid/oversized capabilities remain unverified without provider error leakage',async()=>{
 for(const fetchImpl of [async()=>new Response('PRIVATE_ERROR',{status:403}),async()=>new Response('{bad'),async()=>new Response(JSON.stringify({capabilities:[] })),async()=>new Response('x'.repeat(65537)),async()=>{throw Error('PRIVATE_CREDENTIAL');}]){
  const r=await readBlogPublisherPrerequisites({env,fetchImpl});assert.equal(r.publishPosts,null);assert.equal(r.capability,'UNVERIFIED_READ_ONLY_INSPECTION');assert.doesNotMatch(JSON.stringify(r),/PRIVATE/);
 }
});
test('explicit missing publish capability cannot be inferred from edit permission or administrator label',async()=>{
 const r=await readBlogPublisherPrerequisites({env,fetchImpl:async()=>new Response(JSON.stringify({roles:['administrator'],capabilities:{edit_posts:true,publish_posts:false}}))});assert.equal(r.publishPosts,false);assert.equal(r.capability,'PUBLISH_POSTS_NOT_REPORTED');
});
