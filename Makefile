all:
	docker compose -f docker-compose.yml up
down:
	docker compose -f docker-compose.yml down
	docker rm front nginx backend postgres --force
	docker rmi ft_transcendence-customer-auth-service:latest ft_transcendence-frontend:latest ft_transcendence-gateway:latest postgres:17 --force
re: down all