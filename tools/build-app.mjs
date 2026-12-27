// Builds the desktop app. Use: node tools/build-app.mjs darwin arm64   (or: darwin x64, win32 x64)
import{createRequire}from'node:module';import path from'node:path';import{pathToFileURL}from'node:url';import'./copy-game.mjs';
const root=path.join(import.meta.dirname,'..'),req=createRequire(path.join(root,'app/package.json')),{packager}=await import(pathToFileURL(req.resolve('@electron/packager')).href);
const[platform=process.platform,arch=process.arch]=process.argv.slice(2);
const out=await packager({dir:path.join(root,'app'),out:path.join(root,'dist'),overwrite:true,platform,arch,name:'Hide and Hunt',executableName:'Hide and Hunt',appBundleId:'com.hideandhunt.game',icon:path.join(root,'app/icon'),asar:false,prune:true,ignore:[/icon\.(icns|ico)$/,/package-lock\.json$/],
  extendInfo:{NSLocalNetworkUsageDescription:'Hide and Hunt finds and joins games on your own Wi-Fi network.',NSHighResolutionCapable:true,LSApplicationCategoryType:'public.app-category.games'}});
console.log(out.join('\n'));
