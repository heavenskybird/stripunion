import test from 'node:test';
import assert from 'node:assert/strict';
import { readBlogPostsInventory } from '../blog-inventory.mjs';
const env = { WP_USERNAME: 'fixture', WP_APP_PASSWORD: 'fixture' };
const post = id => ({id, slug:`post-${id}`,status:'draft',title:{raw:'Fixture'}});
const page = (posts,total=posts.length,pages=Math.ceil(total/100)) => new Response(JSON.stringify(posts),{headers:{'x-wp-total':String(total),'x-wp-totalpages':String(pages)}});
test('complete authenticated inventory is bounded GET-only, preserves empty draft slugs, and proves count',async()=>{
 let calls=0;
 const rows=await readBlogPostsInventory({env,fetchImpl:async(url,options)=>{
  calls++;assert.equal(new URL(url).origin,'https://blog.stripunion.com');assert.equal(options.method||'GET','GET');assert.equal(options.redirect,'error');
  return calls===1?page(Array.from({length:100},(_,i)=>post(i+1)),101):page([{...post(101),slug:''}],101);
 }});
 assert.equal(calls,2);assert.equal(rows.length,101);assert.equal(rows.at(-1).slug,'');
});
test('a moving page boundary cannot silently omit an earlier post',async()=>{
 let calls=0;
 await assert.rejects(readBlogPostsInventory({env,fetchImpl:async()=>++calls===1?page(Array.from({length:100},(_,i)=>post(i+1)),101):page([post(100)],101)}),/DUPLICATE_IDENTITY/);
 assert.equal(calls,2);
});
test('changed pagination totals and partial pages hold without retry or completion',async()=>{
 for(const second of [page([post(101),post(102)],102),page([],101)]){
  let calls=0;
  await assert.rejects(readBlogPostsInventory({env,fetchImpl:async()=>++calls===1?page(Array.from({length:100},(_,i)=>post(i+1)),101):second}),/CHANGED_DURING_READ|PARTIAL_PAGE/);
  assert.equal(calls,2);
 }
});
test('missing total headers and invalid identities never certify complete inventory',async()=>{
 for(const response of [new Response('[]',{headers:{'x-wp-totalpages':'1'}}),page([post(0)]),page([post('12')]),page([],5001,51)]){
  await assert.rejects(readBlogPostsInventory({env,fetchImpl:async()=>response}),/PAGINATION_NOT_PROVEN_COMPLETE|INVALID_OR_DUPLICATE_IDENTITY/);
 }
});
test('official zero-count response is complete; absent credentials stop before transport',async()=>{
 assert.deepEqual(await readBlogPostsInventory({env,fetchImpl:async()=>page([])}),[]);
 let calls=0;await assert.rejects(readBlogPostsInventory({env:{},fetchImpl:async()=>{calls++;}}),/CREDENTIALS_REQUIRED/);assert.equal(calls,0);
});
