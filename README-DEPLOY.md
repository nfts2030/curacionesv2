# Deployment Guide for Visionary Canvas on a VPS

Hello! This guide provides the steps to correctly deploy your Next.js application ("Visionary Canvas") to a subfolder on your VPS.

## The Problem: 404 Not Found Errors

When you deploy a Next.js application to a subfolder (like `/apps/curaciones-v3/`), the application needs to know where to find its files (JavaScript, CSS, images, etc.).

By default, Next.js assumes it's running at the root of a domain and tries to load files from paths like `/_next/static/...`. However, on your server, those files are actually at `/apps/curaciones-v3/_next/static/...`. This mismatch is what causes the 404 "Not Found" errors you are seeing.

## The Solution: `basePath` and Nginx Configuration

To fix this, we need to do two things:

1.  **Configure Next.js**: Tell the application about its subfolder using the `basePath` setting.
2.  **Configure Nginx**: Make sure your web server correctly routes requests to your Next.js application.

---

### Step 1: Configure `basePath` in Next.js (I have already done this for you)

I have updated your `next.config.ts` file to include the `basePath`. This tells Next.js to automatically prefix all its links and asset paths with your subfolder.

**File:** `next.config.ts`
```javascript
import type {NextConfig} from 'next';

const nextConfig: NextConfig = {
  /* config options here */
  basePath: '/apps/curaciones-v3', // This is the line I added!
  typescript: {
    ignoreBuildErrors: true,
  },
  // ... other settings
};

export default nextConfig;
```

### Step 2: Re-build Your Application

After changing the configuration, you **must** rebuild your application for the changes to take effect.

Run the following command in your project directory on the VPS:
```bash
cd /home/petgascoin/public_html/apps/curaciones-v3
npm run build
```
This will generate a new `.next` folder with the correct paths.

### Step 3: Configure Nginx as a Reverse Proxy

Your Next.js application runs as its own server (usually on a port like 3000). You need to configure Nginx to act as a "reverse proxy," which means it will forward incoming web traffic from `https://app.petgascoin.com/apps/curaciones-v3/` to your running Next.js application.

Based on your server documentation, here is the Nginx configuration you should add to `/etc/nginx/conf.d/app.petgascoin.conf`.

**Action**: Edit the Nginx config file:
```bash
sudo nano /etc/nginx/conf.d/app.petgascoin.conf
```

Add the following `location` block inside the `server` block:

```nginx
# --- Add this configuration for the Curaciones V3 App ---

location /apps/curaciones-v3/ {
    # This tells Nginx to forward requests to your Next.js app,
    # which should be running on port 3000.
    proxy_pass http://localhost:3000/apps/curaciones-v3/;
    
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection 'upgrade';
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_cache_bypass $http_upgrade;
}
```

### Step 4: Test and Restart Nginx

After adding the configuration, test it to make sure there are no syntax errors:
```bash
sudo nginx -t
```

If it shows "syntax is ok" and "test is successful", restart Nginx to apply the changes:
```bash
sudo systemctl restart nginx
```

### Step 5: Run Your Next.js Application with PM2

To keep your application running permanently, you should use a process manager like `pm2`.

1.  **Start the application with PM2:**
    ```bash
    # Navigate to your app directory
    cd /home/petgascoin/public_html/apps/curaciones-v3
    
    # Start the app. Replace "curaciones-v3" with your desired app name.
    pm2 start npm --name "curaciones-v3" -- start
    ```

2.  **Save the PM2 process list:** (This makes sure it restarts after a server reboot)
    ```bash
    pm2 save
    ```

### Summary of Commands to Run on Your VPS:

1.  `cd /home/petgascoin/public_html/apps/curaciones-v3`
2.  `git pull` (to get the `next.config.ts` change)
3.  `npm install` (if you have new packages)
4.  `npm run build`
5.  `sudo nano /etc/nginx/conf.d/app.petgascoin.conf` (and add the `location` block from Step 3)
6.  `sudo nginx -t`
7.  `sudo systemctl restart nginx`
8.  `pm2 start npm --name "curaciones-v3" -- start`
9.  `pm2 save`

After following these steps, your application at `https://app.petgascoin.com/apps/curaciones-v3/` should load correctly without any 404 errors. Let me know if you run into any other issues!
