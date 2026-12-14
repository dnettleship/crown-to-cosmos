'use strict';
// The scenario itself lives in modern.js, which an already-running local
// server is allowed to serve. This file remains the import used by tests.
if(typeof module!=='undefined')module.exports=require('./modern').Space;
