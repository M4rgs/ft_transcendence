all:
	docker compose up --build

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
