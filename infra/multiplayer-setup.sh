#!/bin/zsh
# PLANNED, NOT ENABLED: one-off setup for hosted multiplayer.
# Every command is commented out. Nothing here has been created in AWS.
#
# Design
#   Players open https://d2vym9069hpfr0.cloudfront.net/ as now. CloudFront keeps
#   serving the game from S3, and sends only /room and /version to a $5/month
#   Lightsail instance (0.5 GB, eu-west-2) running server.js under systemd.
#   Rooms live in that server's memory, so it is one instance; a restart ends
#   games in progress.
#   CloudFront -> server is plain HTTP on port 8770. CloudFront adds a secret
#   X-Origin-Secret header, and server.js refuses requests without it, so the
#   server can't be used directly by its IP address.
#
# Open question before enabling
#   CloudFront needs a DNS name for its origin, not an IP address, and this
#   account has no Route 53 domain. Step 2 checks whether AWS's ec2-style name
#   resolves to the Lightsail static IP. If it doesn't, a domain is needed
#   (Route 53: ~$14/year for .com plus $0.50/month for the zone).
#
# set -euo pipefail
# cd "${0:A:h}/.."
# REGION=eu-west-2 NAME=crown-to-cosmos-server DIST=E3VVDEPELIKNT9
# PUBLIC_URL=https://d2vym9069hpfr0.cloudfront.net/
# KEY=~/.ssh/crown-to-cosmos
#
# # 1. SSH key, instance ($5 plan: nano_3_0, Amazon Linux 2023), static IP.
# [[ -f $KEY ]] || ssh-keygen -t ed25519 -N '' -f $KEY -C crown-to-cosmos
# aws lightsail import-key-pair --region $REGION --key-pair-name crown-to-cosmos \
#   --public-key-base64 "$(cat $KEY.pub)"
# aws lightsail create-instances --region $REGION --instance-names $NAME \
#   --availability-zone ${REGION}a --blueprint-id amazon_linux_2023 \
#   --bundle-id nano_3_0 --key-pair-name crown-to-cosmos
# aws lightsail allocate-static-ip --region $REGION --static-ip-name $NAME-ip
# aws lightsail attach-static-ip --region $REGION --static-ip-name $NAME-ip --instance-name $NAME
# IP=$(aws lightsail get-static-ip --region $REGION --static-ip-name $NAME-ip \
#   --query staticIp.ipAddress --output text)
#
# # Firewall: SSH and the game port only. (Lightsail can't filter by CloudFront's
# # address list, which is why server.js checks the secret header.)
# aws lightsail put-instance-public-ports --region $REGION --instance-name $NAME \
#   --port-infos fromPort=22,toPort=22,protocol=tcp fromPort=8770,toPort=8770,protocol=tcp
#
# # 2. Origin DNS name (see open question above).
# ORIGIN_HOST=ec2-${IP//./-}.$REGION.compute.amazonaws.com
# [[ "$(dig +short $ORIGIN_HOST)" == "$IP" ]] || { echo "No AWS DNS name for $IP; a domain is needed"; exit 1; }
#
# # 3. Server software: Node 22, automatic security updates, a locked-down service user.
# SECRET=$(openssl rand -hex 24)
# ssh -i $KEY -o StrictHostKeyChecking=accept-new ec2-user@$IP sudo bash -s <<EOF
# dnf install -y nodejs22 dnf-automatic rsync
# sed -i 's/^upgrade_type.*/upgrade_type = security/; s/^apply_updates.*/apply_updates = yes/' /etc/dnf/automatic.conf
# systemctl enable --now dnf-automatic.timer
# useradd --system --home /opt/crown-to-cosmos --shell /sbin/nologin crown || true
# install -d -o ec2-user /opt/crown-to-cosmos
# cat > /etc/systemd/system/crown-to-cosmos.service <<UNIT
# [Unit]
# Description=Crown to Cosmos multiplayer server
# After=network-online.target
# [Service]
# User=crown
# WorkingDirectory=/opt/crown-to-cosmos
# Environment=HOST=0.0.0.0 PORT=8770 PUBLIC_URL=$PUBLIC_URL ORIGIN_SECRET=$SECRET
# ExecStart=/usr/bin/node-22 server.js
# Restart=on-failure
# NoNewPrivileges=true
# ProtectSystem=strict
# ProtectHome=true
# PrivateTmp=true
# [Install]
# WantedBy=multi-user.target
# UNIT
# systemctl daemon-reload
# systemctl enable crown-to-cosmos
# EOF
#
# # 4. First upload of the server code (deploy.sh does this on later commits).
# SERVER_HOST=$IP ./deploy.sh
#
# # 5. CloudFront: add the Lightsail origin and route /room and /version to it.
# #    Cache disabled (4135ea2d-...), all viewer headers except Host forwarded
# #    (b689b0a8-...) so the server sees Origin and Content-Type, POST allowed.
# aws cloudfront get-distribution-config --id $DIST > /tmp/dist.json
# ETAG=$(jq -r .ETag /tmp/dist.json)
# jq --arg host $ORIGIN_HOST --arg secret $SECRET '.DistributionConfig
#  | .Origins.Items += [{Id:"game-server",DomainName:$host,OriginPath:"",
#      CustomHeaders:{Quantity:1,Items:[{HeaderName:"X-Origin-Secret",HeaderValue:$secret}]},
#      CustomOriginConfig:{HTTPPort:8770,HTTPSPort:443,OriginProtocolPolicy:"http-only",
#        OriginSslProtocols:{Quantity:1,Items:["TLSv1.2"]},OriginReadTimeout:30,OriginKeepaliveTimeout:5}}]
#  | .Origins.Quantity = (.Origins.Items|length)
#  | .CacheBehaviors = {Quantity:2,Items:(["/room","/version"]|map({PathPattern:.,
#      TargetOriginId:"game-server",ViewerProtocolPolicy:"https-only",Compress:true,
#      CachePolicyId:"4135ea2d-6df8-44a3-9df3-4b5a84be39ad",
#      OriginRequestPolicyId:"b689b0a8-53d0-40ab-baf2-68738e2966ac",
#      AllowedMethods:{Quantity:7,Items:["GET","HEAD","OPTIONS","PUT","POST","PATCH","DELETE"],
#        CachedMethods:{Quantity:2,Items:["GET","HEAD"]}}}))}' /tmp/dist.json > /tmp/dist-new.json
# aws cloudfront update-distribution --id $DIST --if-match $ETAG --distribution-config file:///tmp/dist-new.json
# aws cloudfront wait distribution-deployed --id $DIST
#
# # 6. Smoke test: /version comes from the server, and direct access is refused.
# curl -s ${PUBLIC_URL}version                      # expect {"version":4}
# curl -s -o /dev/null -w '%{http_code}\n' http://$IP:8770/version   # expect 403
#
# echo "Add SERVER_HOST=$IP to deploy.sh"
