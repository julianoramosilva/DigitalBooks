#!/usr/bin/env bash
set -euo pipefail

sudo dnf update -y
sudo dnf install -y nginx git
curl -fsSL https://rpm.nodesource.com/setup_22.x | sudo bash -
sudo dnf install -y nodejs

sudo mkdir -p /opt/api-manager
sudo chown -R ec2-user:ec2-user /opt/api-manager

echo "Copie o projeto para /opt/api-manager, ajuste o .env e execute:"
echo "npm install"
echo "npx prisma generate"
echo "npx prisma migrate deploy"
echo "npm run build"
echo "sudo cp deploy/systemd/api-manager.service /etc/systemd/system/api-manager.service"
echo "sudo systemctl daemon-reload && sudo systemctl enable --now api-manager"
echo "sudo cp deploy/nginx/api-manager.conf /etc/nginx/conf.d/api-manager.conf"
echo "sudo nginx -t && sudo systemctl enable --now nginx && sudo systemctl reload nginx"
