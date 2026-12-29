const fs=require("node:fs"),crypto=require("node:crypto");
if(!fs.existsSync(".env.local"))fs.writeFileSync(".env.local","FABLE_PREVIEW=yes\nSTUDIO_KEY="+crypto.randomBytes(24).toString("base64url")+"\n",{mode:0o600,flag:"wx"});

