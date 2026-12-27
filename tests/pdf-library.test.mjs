import test from 'node:test';
import assert from 'node:assert/strict';
import {PDF_CATALOG,PDF_SEALED} from '../public/pdf-catalog.js';
import {selectPDFs,decryptPDFLinks} from '../public/pdf-library.js';
import {TOPICS} from '../public/curriculum.js';

test('all 102 uploaded PDF records are preserved and linked only to valid lessons',()=>{
 const topics=new Set(TOPICS.map(t=>t.id));
 const ids=new Set(PDF_CATALOG.map(p=>p.id));
 assert.equal(PDF_CATALOG.length,102);
 assert.equal(ids.size,102);
 for(const p of PDF_CATALOG){
  assert.ok(p.name.endsWith('.pdf'));
  assert.ok(p.bytes>0);
  assert.ok(p.level>=0&&p.level<=5);
  assert.ok(p.topics.every(t=>topics.has(t)),p.id);
  assert.ok(p.related.every(id=>ids.has(id)&&id!==p.id),p.id);
 }
 assert.equal(selectPDFs().length,102);
 assert.equal(selectPDFs({subject:'mat'}).length,14);
 assert.equal(selectPDFs({topic:'mat-z04'}).length,2);
 assert.equal(selectPDFs({search:'cinematica'}).length,2);
 assert.ok(selectPDFs({mode:'exams'}).length>15);
 assert.ok(selectPDFs({level:'5'}).every(p=>['geo','hist'].includes(p.subject)));
});
test('the public catalogue contains no unencrypted Library identifiers and rejects invalid activation codes',async()=>{
 assert.ok(!JSON.stringify(PDF_CATALOG).includes('libfile_'));
 assert.ok(!JSON.stringify(PDF_SEALED).includes('libfile_'));
 assert.ok(PDF_SEALED.cipher.length>1000);
 await assert.rejects(decryptPDFLinks('A'.repeat(43)));
 await assert.rejects(decryptPDFLinks('invalid'));
});
