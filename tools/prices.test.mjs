import test from 'node:test';
import assert from 'node:assert/strict';
import { money, getSaving, linkPromos } from '../assets/js/data.js';

test('Precios y ahorros con miles y dos decimales', () => {
  assert.equal(money(1449), 'S/ 1,449.00');
  assert.equal(money('1811.25'), 'S/ 1,811.25');
  assert.equal(money('89,9'), 'S/ 89.90');
  assert.equal(money(0), '');
  assert.equal(money(getSaving({type:'Descuento', regular:1811.25, discounted:1449})), 'S/ 362.25');
});

test('Las muestras nunca generan un vínculo comercial', () => {
  const profile = {id:1};
  const example = {example:true, profileId:1};
  linkPromos([profile], [example]);
  assert.equal(example.profile,null);
  assert.equal(profile.promos.length,0);
});
