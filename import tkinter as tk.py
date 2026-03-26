import tkinter as tk
from tkinter import messagebox
import serial

ser = None

def connect_port():
    global ser
    port = port_entry.get().strip()

    if not port:
        messagebox.showerror("Ошибка", "Введите COM-порт, например COM8")
        return

    try:
        ser = serial.Serial(port, 9600, timeout=1)
        status_value.config(text=f"Подключено: {port}")
        add_log(f"Успешное подключение к {port}")
    except Exception as e:
        messagebox.showerror("Ошибка подключения", str(e))
        add_log(f"Ошибка подключения: {e}")

def send_command(command):
    global ser

    if ser is None or not ser.is_open:
        messagebox.showwarning("Нет подключения", "Сначала подключись к Arduino")
        add_log("Нет подключения к Arduino")
        return

    try:
        ser.write((command + "\n").encode())
        add_log(f"Отправлено: {command}")
    except Exception as e:
        messagebox.showerror("Ошибка отправки", str(e))
        add_log(f"Ошибка отправки: {e}")

def led_on():
    send_command("on")

def led_off():
    send_command("off")

def update_brightness_label(value):
    brightness_value_label.config(text=str(int(float(value))))

def send_brightness(event=None):
    value = brightness_scale.get()
    send_command(str(value))

def add_log(text):
    log_box.insert(tk.END, text + "\n")
    log_box.see(tk.END)

root = tk.Tk()
root.title("Arduino LED Control Panel")
root.geometry("650x500")
root.resizable(False, False)

title_label = tk.Label(root, text="УПРАВЛЕНИЕ СВЕТОДИОДОМ ARDUINO", font=("Arial", 18, "bold"))
title_label.pack(pady=15)

top_frame = tk.Frame(root)
top_frame.pack(pady=10)

tk.Label(top_frame, text="COM-порт:", font=("Arial", 12)).grid(row=0, column=0, padx=8)

port_entry = tk.Entry(top_frame, font=("Arial", 12), width=12)
port_entry.grid(row=0, column=1, padx=8)
port_entry.insert(0, "COM8")

connect_btn = tk.Button(top_frame, text="Подключиться", font=("Arial", 12, "bold"), width=15, command=connect_port)
connect_btn.grid(row=0, column=2, padx=8)

status_frame = tk.Frame(root)
status_frame.pack(pady=10)

tk.Label(status_frame, text="Статус:", font=("Arial", 12, "bold")).pack(side=tk.LEFT)
status_value = tk.Label(status_frame, text="Не подключено", font=("Arial", 12))
status_value.pack(side=tk.LEFT, padx=10)

buttons_frame = tk.Frame(root)
buttons_frame.pack(pady=20)

on_btn = tk.Button(buttons_frame, text="ON", font=("Arial", 16, "bold"), width=12, height=2, command=led_on)
on_btn.grid(row=0, column=0, padx=20)

off_btn = tk.Button(buttons_frame, text="OFF", font=("Arial", 16, "bold"), width=12, height=2, command=led_off)
off_btn.grid(row=0, column=1, padx=20)

brightness_frame = tk.Frame(root)
brightness_frame.pack(pady=20)

tk.Label(brightness_frame, text="Яркость светодиода", font=("Arial", 14, "bold")).pack()

brightness_value_label = tk.Label(brightness_frame, text="0", font=("Arial", 14))
brightness_value_label.pack(pady=5)

brightness_scale = tk.Scale(
    brightness_frame,
    from_=0,
    to=255,
    orient=tk.HORIZONTAL,
    length=400,
    font=("Arial", 11),
    command=update_brightness_label
)
brightness_scale.pack(pady=10)

brightness_scale.bind("<ButtonRelease-1>", send_brightness)

set_btn = tk.Button(
    brightness_frame,
    text="Установить яркость",
    font=("Arial", 12, "bold"),
    width=20,
    command=send_brightness
)
set_btn.pack(pady=10)

log_title = tk.Label(root, text="Лог команд", font=("Arial", 13, "bold"))
log_title.pack(pady=(20, 5))

log_box = tk.Text(root, height=8, width=70, font=("Consolas", 10))
log_box.pack(pady=5)

root.mainloop()