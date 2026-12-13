/** @type {import('next').NextConfig} */
const config = {
  poweredByHeader:false,
  devIndicators:false,
  images:{formats:['image/webp'],deviceSizes:[360,430,640,768,960,1080,1280,1440,1600,1920,2160],imageSizes:[48,64,96,128,160,192,256,320],qualities:[85,90,95]},
  experimental: {cpus:2,inlineCss:true}
}
export default config
