import tkinter as tk
import serial

# ПОРТ (измени если надо)
ser = serial.Serial("COM8", 9600)

def led_on():
    ser.write(b"on\n")

def led_off():
    ser.write(b"off\n")

def set_brightness():
    value = entry.get()
    if value.isdigit():
        ser.write((value + "\n").encode())

root = tk.Tk()
root.title("Arduino LED Control")
root.geometry("300x200")

btn_on = tk.Button(root, text="ON", width=20, command=led_on)
btn_on.pack(pady=10)

btn_off = tk.Button(root, text="OFF", width=20, command=led_off)
btn_off.pack(pady=10)

entry = tk.Entry(root)
entry.pack()

btn_set = tk.Button(root, text="Set Brightness", command=set_brightness)
btn_set.pack(pady=10)

root.mainloop()