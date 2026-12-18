import test from 'node:test'
import assert from 'node:assert/strict'
import {filterTradeOffers,TRADE_PAGE_SIZE} from '../src/lib/kohidexTrades.mjs'
const cards=new Map([['geisha',{name:'Geïsha',collectible:{number:'003'},species:'arabica'}],['bourbon',{name:'Bourbon',collectible:{number:'002'},species:'arabica'}],['robusta',{name:'Robusta',collectible:{number:'009'},species:'canephora'}]])
const owned=new Map([['bourbon',2],['robusta',1]])
const offers=[{id:'a',offered:'geisha',wanted:'bourbon',available:true},{id:'b',offered:'robusta',wanted:'geisha',available:true},{id:'c',offered:'bourbon',wanted:'geisha',mine:true,available:true},{id:'d',offered:'geisha',wanted:'bourbon',available:false,received:true}]
const ids=(filter,query='')=>filterTradeOffers(offers,filter,query,owned,cards).map(o=>o.id)
test('filters preserve ownership and history',()=>{assert.deepEqual(ids('all'),['a','b','c','d']);assert.deepEqual(ids('mine'),['c','d']);assert.deepEqual(ids('missing'),['a']);assert.deepEqual(ids('possible'),['a'])})
test('accent insensitive card number and search both sides',()=>{assert.deepEqual(ids('all','GEISHA 002'),['a','c','d']);assert.deepEqual(ids('possible','003'),['a']);assert.deepEqual(ids('all','canephora'),['b']);assert.equal(TRADE_PAGE_SIZE,6)})
