import fs from 'node:fs/promises';
import {createHash} from 'node:crypto';
import test from 'node:test';
import assert from 'node:assert/strict';
import {blogHash,publishReviewedBlog} from '../blog-production-chain.mjs';
import {reviewBlogDraft} from '../blog-recovery-workbench.mjs';
const root='ops/editorial/blog-review/2026-12-07/unexpected-gmail-forwarding';
const load=async name=>JSON.parse(await fs.readFile(`${root}/${name}.json`,'utf8'));
test('first Blog review package binds actual prepared/revised bytes without asserting approval',async()=>{
 const [wrapper,review,input,brief]=await Promise.all(['artifact','review','draft-input','brief'].map(load));
 const html=await fs.readFile(`${root}/article.html`,'utf8');
 assert.equal(wrapper.artifactHash,blogHash(wrapper.artifact));assert.equal(review.artifactHash,wrapper.artifactHash);
 assert.equal(wrapper.artifact.payload.content,html);assert.equal(input.content,html);assert.deepEqual(wrapper.artifact.brief,brief);
 assert.equal(review.contentSha256,createHash('sha256').update(html).digest('hex'));
 assert.equal(wrapper.reviewRequired,true);assert.equal(wrapper.published,false);assert.equal(review.decision,'pending');
 assert.equal(review.reviewer,null);assert.ok(Object.values(review.checks).every(value=>value===false));
 assert.equal(wrapper.authorRevision.parentArtifactHash,'0987a136eb181b5d56a0847329e2a7878b1c17065310ea5e1e7d7994bbdd85d5');
 assert.equal(wrapper.authorRevision.inventoryNotRefreshed,true);assert.equal(wrapper.artifact.createdAt,'2026-12-07T11:57:24.287Z');
 const gate=reviewBlogDraft({...wrapper.artifact.payload,review:review.checks},[]);
 assert.deepEqual(gate.reasons,['EDITORIAL_REVIEW_REQUIRED']);
 assert.match(html,/change your password immediately and turn off forwarding/);
 assert.doesNotMatch(html,/<(?:script|iframe|form|img|table)\b|\bon\w+\s*=|javascript:|href\s*=/i);
});
test('pending exact-content review cannot reach journal, publisher or verifier even with operator on',async()=>{
 const [wrapper,review]=await Promise.all(['artifact','review'].map(load));let calls=0;
 const forbidden=()=>{calls++;throw Error('must not reach transport');};
 await assert.rejects(publishReviewedBlog({artifact:wrapper.artifact,review,enabled:true,authorizeReviewer:async()=>true,
  store:{read:forbidden,write:forbidden},publisher:{publish:forbidden},verifier:{verify:forbidden}}),/REVIEW_INVALID_OR_EXPIRED/);
 assert.equal(calls,0);
});
test('two-cycle policy cannot activate publication, scheduling or sends',async()=>{
 const policy=JSON.parse(await fs.readFile('ops/editorial/blog-review/release-policy.json','utf8'));
 assert.equal(policy.phaseOne.requiredVerifiedCycles,2);assert.equal(policy.phaseTwo.proposedMaximumPerDay,1);
 assert.equal(policy.phaseTwo.automaticPromotion,false);assert.equal(policy.phaseTwo.everyArticleStillRequiresExactReview,true);
 for(const field of ['automaticPublication','automaticSchedule','socialSends','publicationAuthorizedByThisFile'])assert.equal(policy[field],false);
});
