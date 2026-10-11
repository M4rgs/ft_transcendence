all:
	@sed -i '/^BACKEND_HOST=/d' .env && echo "BACKEND_HOST=$$(hostname)" >> .env
	docker compose up 

stop:
	docker compose stop

down:
	docker compose down

clean:
	docker compose down --rmi all --volumes --remove-orphans

fclean: clean

re: fclean all

logs:
	docker compose logs -f

ps:
	docker compose ps