# 使用轻量的 Node 镜像
FROM node:20-alpine

# 容器里的工作目录
WORKDIR /app

# 先复制 package 文件，安装依赖
COPY package*.json ./
RUN npm install --only=production

# 再复制剩余代码
COPY . .

# 环境变量
ENV PORT=3000
EXPOSE 3000

# 启动命令
CMD ["npm", "start"]
