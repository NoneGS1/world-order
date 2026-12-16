ObjC.import('Foundation');
function run(argv){ const s=$.NSString.stringWithContentsOfFileEncodingError(argv[0],4,null).js; try { new Function(s); return 'OK'; } catch(e){ return 'SYNTAX ' + e; } }
