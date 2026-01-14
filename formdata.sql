POST /verify-images HTTP/1.1
Content-Type: multipart/form-data; boundary=----SpringFormBoundaryABC123

------SpringFormBoundaryABC123
Content-Disposition: form-data; name="file"; filename="cccd.jpg"
Content-Type: image/jpeg

<binary data của resource1>
------SpringFormBoundaryABC123
Content-Disposition: form-data; name="description"
Content-Type: text/plain; charset=UTF-8

ảnh CCCD
------SpringFormBoundaryABC123
Content-Disposition: form-data; name="file"; filename="cmt.jpg"
Content-Type: image/jpeg

<binary data của resource2>
------SpringFormBoundaryABC123
Content-Disposition: form-data; name="description"
Content-Type: text/plain; charset=UTF-8

ảnh CMT
------SpringFormBoundaryABC123--