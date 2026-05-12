@echo off
set MYSQL="E:\Application\Xampp\mysql\bin\mysql.exe"
%MYSQL% -u root -e "CREATE DATABASE IF NOT EXISTS mdrrmo_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
echo Database created.
