all:
	docker compose up 

stop:
	docker compose stop

down:
	docker compose down

clean:
	docker compose down --rmi all --volumes --remove-orphans

fclean: clean
	docker container prune -f
	docker image prune -a -f
	docker volume prune -f
	docker network prune -f
	docker builder prune -a -f

re: fclean all

logs:
	docker compose logs -f

ps:
	docker compose ps