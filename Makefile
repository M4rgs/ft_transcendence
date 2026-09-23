all:
	docker compose -f docker-compose.yml up
down:
	docker compose -f docker-compose.yml down
	docker rmi ft_transcendence-auth-service:latest ft_transcendence-frontend:latest ft_transcendence-gateway:latest postgres:17 --force
re: down all