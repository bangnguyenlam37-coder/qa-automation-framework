Feature: Alert Dialogs demo (ApiDemos)
  # TC-DEMO-002

  Scenario: Hiển thị và đóng được hộp thoại xác nhận
    Given tôi mở màn hình "Alert Dialogs" trong ApiDemos
    When tôi chọn mục kích hoạt hộp thoại xác nhận có nút OK và Cancel
    Then hộp thoại xác nhận được hiển thị
    When tôi nhấn OK để đóng hộp thoại
    Then hộp thoại không còn hiển thị
